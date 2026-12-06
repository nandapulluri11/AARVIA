# AARVIA — Post-Integration Code Review & Regression Audit

**Date:** 2026-12-06  
**Scope:** Independent code review and regression audit of AARVIA V1 integration changes across `backend/app/api_routes/modules.py`, `backend/app/models/entities.py`, `backend/app/schemas/aarvia.py`, `backend/migrations/versions/0007_phase12_projects_habits_goals.py`, `backend/app/core/database.py`, `src/app/App.tsx`, `src/features/projects/ProjectsPage.tsx`, `src/features/personal-life/PersonalLifePage.tsx`, `src/services/aarviaApi.ts`, `src/features/auth/AuthOnboardingPage.tsx`, and `src/features/settings/SettingsPage.tsx`.

---

## 1. Issues Discovered & Fixed

1. **Goal Status Enum Mismatch on Frontend (`PersonalLifePage.tsx`) — P1 Bug (Fixed):**
   - `PersonalLifePage.tsx` sent `status: 'active'` on `createGoal` and `handleUpdateGoalProgress` (when `< 100%`), whereas `GoalCreate` / `GoalUpdate` in `backend/app/schemas/aarvia.py` enforce `Literal["not_started", "in_progress", "completed", "paused"]`. Authenticated requests would have failed with `422 Unprocessable Entity`.
   - **Fix:** Updated `PersonalLifePage.tsx` to send `'in_progress'` instead of `'active'`.

2. **Project Progress Manipulation & Out-of-Sync Overwrite (`modules.py`, `aarvia.py`) — P1 Bug (Fixed):**
   - `ProjectCreate` accepted an arbitrary `progress` integer (`0..100`) on creation, and `PATCH /api/v1/projects/{project_id}` allowed `progress` to overwrite task-derived progress even when `ProjectTask` rows existed.
   - **Fix:** Removed `progress` from `ProjectCreate` (new projects initialize at `0`), and updated `update_project` so projects with tasks always derive `progress` from persisted `ProjectTask` completion ratios.

3. **Goal Status vs. Progress Synchronization (`modules.py`) — P2 Bug (Fixed):**
   - `create_goal` and `update_goal` could leave `status="in_progress"` when `progress == 100` (or `progress < 100` when `status == "completed"`).
   - **Fix:** Synchronized `status = "completed"` when `progress == 100` and `progress = 100` when `status == "completed"`.

4. **SQLite Orphaned `ProjectTask` Rows on `DELETE /projects/{id}` (`modules.py`) — P1 Data Integrity Bug (Fixed):**
   - `backend/app/core/database.py` does not enable `PRAGMA foreign_keys=ON` on SQLite connections, and `Project` lacked an ORM cascade, meaning deleting a `Project` in SQLite could leave orphaned `ProjectTask` rows.
   - **Fix:** Updated `delete_project` in `modules.py` to explicitly delete child `ProjectTask` rows for `proj.id` prior to deleting `proj` (safe on both SQLite and PostgreSQL).

5. **Migration `0007` No-Op `downgrade()` (`0007_phase12_projects_habits_goals.py`) — P2 Bug (Fixed):**
   - `downgrade()` was `pass`, preventing clean schema rollback from `0007` to `0006`.
   - **Fix:** Implemented `downgrade()` using `op.batch_alter_table` to drop the 7 added columns when present. Verified `alembic downgrade 0006_phase11_reminders_notifications` followed by `alembic upgrade head`.

6. **Whitespace-Only Title/Name Acceptance (`aarvia.py`) — P2 Validation Bug (Fixed):**
   - `ProjectCreate.name`, `ProjectUpdate.name`, `ProjectTaskCreate.title`, `ProjectTaskUpdate.title`, `HabitCreate.name`, `HabitUpdate.name`, `GoalCreate.title`, and `GoalUpdate.title` accepted whitespace-only strings (`"   "`).
   - **Fix:** Applied `StringConstraints(strip_whitespace=True, min_length=1, ...)` to all name/title fields.

7. **Frontend Task Metadata Loss, Lazy Thread Loading & Duplicate Submissions (`aarviaApi.ts`, `App.tsx`, `ProjectsPage.tsx`, `PersonalLifePage.tsx`) — P2 Bugs (Fixed):**
   - Extended `aarviaApi.createTask` and `App.tsx` `handleAddTask` to forward `category`, `due_label`, and `time_block`.
   - Updated `App.tsx` `onSelectThread` to fetch `aarviaApi.getConversation(threadId)` when selecting an authenticated thread whose messages have not yet been loaded.
   - Added `submitting` state guards on create forms in `ProjectsPage.tsx` and `PersonalLifePage.tsx` to prevent duplicate `POST` submissions on double-click.

---

## 2. Security Findings

- **Ownership & Authorization:** All `/projects`, `/projects/{id}/tasks`, `/habits`, and `/goals` routes enforce JWT authentication via `Depends(get_current_user)` and strict `user_id == current_user.id` ownership via `_get_owned_or_404`.
- **Cross-Project Task Spoofing:** `update_project_task` and `delete_project_task` verify ownership of both the parent `Project` and the `ProjectTask` AND verify `pt.project_id == proj.id` (rejecting mismatched pairs with `404`).
- **Invalid IDs & Payloads:** Non-existent IDs return `404`; invalid bounds (`target_days=0`, `progress=150`, whitespace-only names) return `422`.
- **Session Isolation:** In-memory JWT storage (`apiClient.ts`) avoids `localStorage` XSS exposure; `SettingsPage` logout/delete clears `setAuthToken(null)` and calls `App.tsx` `handleLogout()` to reset all user-specific state.

---

## 3. Database & Progress Integrity Findings

- **Relationships & Cascades:** `ProjectTask.project_id` has `ForeignKey("projects.id", ondelete="CASCADE")` and `index=True`, and `delete_project` explicitly deletes child `ProjectTask` rows so both SQLite and PostgreSQL remain consistent.
- **Progress Derivation:**
  - **Projects:** `Project.progress` is derived from persisted `ProjectTask` completion ratios (`round(completed / total * 100)`) on task create/toggle/delete and protected against manual overwrite on `PATCH /projects/{id}` when tasks exist.
  - **Habits:** `progress` is computed on read (`min(100, round(completed_count / max(1, target_days) * 100))`), and `completed_count` / `streak_days` increment/decrement only on state transitions (`completed_today` changing `False <-> True`).
  - **Goals:** `status` and `progress` remain synchronized at completion (`100%` <-> `"completed"`).
- **PostgreSQL Compatibility:** Models and migration `0007` use standard SQLAlchemy types and `op.batch_alter_table`, compatible with PostgreSQL by inspection, **but live PostgreSQL execution remains unverified** because no local PostgreSQL credentials are available.

---

## 4. Tests Actually Executed & Results

| Check | Command | Outcome | Scope |
|---|---|---|---|
| **Alembic Downgrade/Upgrade** | `./.venv/Scripts/alembic.exe downgrade 0006_phase11_reminders_notifications` → `upgrade head` | **Passed** | SQLite local database |
| **Backend Pytest** | `./.venv/Scripts/pytest.exe -v` | **20/20 Passed** (`14.15s`) | FastAPI `TestClient` + SQLite `:memory:` (`MockAIProvider`) |
| **Frontend Typecheck** | `npm run typecheck` | **Passed (0 errors)** | `tsc --noEmit` |
| **Frontend Vitest** | `npm run test` | **17/17 Passed** (`5.31s`) | React 19 + JSDOM |
| **Frontend Build** | `npm run build` | **Passed** (`7.62s`) | `tsc -b && vite build` |

---

## 5. Remaining Blockers

- **Live PostgreSQL 18 (`localhost:5432`):** Blocked (`fe_sendauth: no password supplied`).
- **Docker Runtime:** `docker` CLI not installed locally.
- **Live LLM Provider:** `AI_API_KEY` not configured (`AI_MOCK_MODE=true`; `MockAIProvider` active).
- **SMTP Email Delivery:** `SMTP_ENABLED=false`.
- **Live Chrome DevTools E2E:** `DevToolsActivePort` not active in this environment.

---

## 6. Final Recommendation

**READY FOR CONTROLLED BETA / STAGING** — All discovered post-integration security, progress-consistency, migration-rollback, and frontend-validation bugs are fixed and verified by automated regression tests (`20/20` Pytest, `17/17` Vitest, `tsc --noEmit`, `vite build`, and `alembic` `0007` round-trip). Live PostgreSQL, Docker, SMTP, and live LLM credentials must still be smoke-tested in the target staging environment before public production launch.

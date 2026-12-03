# AARVIA REST API Reference (Phase 3.4)

**Base Prefix:** `/api/v1` (except root probes `/health` and `/ready`)  
**Authentication:** `Authorization: Bearer <access_token>` (JWT HS256)  
**Interactive Docs:** `/docs` (Swagger UI) and `/redoc`

---

## 1. Health & Readiness

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/health` | No | Liveness probe (`status`, `service`) |
| `GET` | `/ready` | No | Database readiness check (`SELECT 1`) |
| `GET` | `/api/v1/health` | No | API status + `ai_mock_mode` boolean |

---

## 2. Authentication & User Profile (`auth_users.py`)

| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | No | Register student + create `StudentProfile` & `UserPreference`; returns JWT (`201`) |
| `POST` | `/api/v1/auth/login` | No | Authenticate with email/password (rate-limited); returns JWT |
| `POST` | `/api/v1/auth/forgot-password` | No | Non-leaking reset request (`email_configured: false` in dev) |
| `POST` | `/api/v1/auth/change-password` | Yes | Verify current password and update Argon2id hash |
| `GET` | `/api/v1/users/me` | Yes | Return combined profile + preferences payload |
| `PATCH` | `/api/v1/users/me` | Yes | Update student profile fields |
| `PATCH` | `/api/v1/users/me/preferences` | Yes | Update language, timezone, `memory_enabled`, notification toggles |
| `GET` | `/api/v1/users/me/export` | Yes | Export user profile, tasks, subjects, and memories JSON |
| `DELETE` | `/api/v1/users/me` | Yes | Permanently delete account and cascade owned records (`204`) |
| `GET` | `/api/v1/dashboard/overview` | Yes | Aggregated student metrics, tasks, exams, and subjects |

---

## 3. Domain Modules (`modules.py`)

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/v1/tasks` | Yes | List tasks (`limit`, `offset`) |
| `POST` | `/api/v1/tasks` | Yes | Create task (`201`) |
| `PATCH` | `/api/v1/tasks/{task_id}` | Yes | Update task fields / completion |
| `DELETE` | `/api/v1/tasks/{task_id}` | Yes | Delete owned task (`204`) |
| `GET` / `POST` | `/api/v1/studies/subjects` | Yes | List / create subjects |
| `GET` / `POST` | `/api/v1/studies/assignments` | Yes | List / create assignments |
| `GET` / `POST` | `/api/v1/studies/exams` | Yes | List / create exams |
| `GET` / `POST` | `/api/v1/reminders` | Yes | List / create reminders |
| `DELETE` | `/api/v1/reminders/{reminder_id}` | Yes | Delete owned reminder (`204`) |
| `GET` | `/api/v1/memory` | Yes | List / search (`?q=`) personal memories |
| `POST` | `/api/v1/memory` | Yes | Create memory (enforces `memory_enabled`, else `403`) |
| `PATCH` / `DELETE` | `/api/v1/memory/{memory_id}` | Yes | Toggle/edit or delete owned memory |
| `GET` / `POST` | `/api/v1/projects` | Yes | List / create projects |
| `GET` / `POST` | `/api/v1/career/goals` | Yes | List / create career goals |
| `GET` | `/api/v1/habits` | Yes | List habits |
| `GET` | `/api/v1/goals` | Yes | List personal goals |

---

## 4. AI Companion & Safe Tool Actions (`ai_routes.py`)

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` / `POST` | `/api/v1/conversations` | Yes | List / create AI conversations |
| `GET` / `DELETE` | `/api/v1/conversations/{conversation_id}` | Yes | Get conversation + messages / delete conversation (`204`) |
| `POST` | `/api/v1/conversations/{conversation_id}/messages` | Yes | Save user prompt, run AI provider with consented memory context, optionally emit `pending_approval` action proposal |
| `POST` | `/api/v1/actions/{proposal_id}/approve` | Yes | Execute allowlisted tool (`create_task` or `create_reminder`) and mark `completed` |
| `POST` | `/api/v1/actions/{proposal_id}/cancel` | Yes | Mark proposal `cancelled` without mutating database |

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
| `GET` / `PATCH` | `/api/v1/preferences` | Yes | Get or update user preferences (`EN`/`TE`/`HI`, `memory_enabled`, notifications) |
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
| `GET` / `POST` | `/api/v1/subjects` | Yes | List (`include_archived`) / create subjects |
| `GET` / `PATCH` / `DELETE` | `/api/v1/subjects/{subject_id}` | Yes | Get, update/archive, or delete subject (`409` if linked work exists unless `force=true`) |
| `GET` / `POST` | `/api/v1/subjects/{subject_id}/topics` | Yes | List / add syllabus topics (auto-recalculates subject progress) |
| `PATCH` / `DELETE` | `/api/v1/topics/{topic_id}` | Yes | Update status/notes or delete topic (auto-recalculates subject progress) |
| `GET` / `POST` / `PATCH` / `DELETE` | `/api/v1/assignments` | Yes | Full assignment CRUD with overdue calculation (`PATCH`/`DELETE /{assignment_id}`) |
| `GET` / `POST` / `PATCH` / `DELETE` | `/api/v1/exams` | Yes | Full exam CRUD with ISO date validation & `days_left` (`PATCH`/`DELETE /{exam_id}`) |
| `GET` / `POST` / `PATCH` / `DELETE` | `/api/v1/study-sessions` | Yes | Study session CRUD (`409` on duplicate completion; `PATCH`/`DELETE /{session_id}`) |
| `POST` | `/api/v1/study-plans/generate` | Yes | Generate validated AI study plan preview (`pending_approval`, no sessions saved yet) |
| `POST` / `PATCH` / `DELETE` | `/api/v1/study-plans/{plan_id}[/approve]` | Yes | Idempotent plan approval (creates `StudySession`s once), edit, or delete |

---

## 5. Study Resources & AI Tutor (`tutor_routes.py`)

| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/api/v1/study-resources/upload` | Yes | Upload PDF/TXT/DOCX (max 5 MB, signature/XML-safe extraction, UUID private storage) |
| `GET` | `/api/v1/study-resources` | Yes | List owned study resources (optional `subject_id` filter) |
| `GET` / `DELETE` | `/api/v1/study-resources/{resource_id}` | Yes | Get metadata or delete owned resource + private file (`204`) |
| `GET` | `/api/v1/study-resources/{resource_id}/status` | Yes | Get processing status (`ready` / `failed`) |
| `POST` | `/api/v1/tutor/chat` | Yes | Document-grounded Q&A (`simple`/`detailed`/`step_by_step`, `EN`/`TE`/`HI`, source refs) |
| `POST` | `/api/v1/tutor/summarize` | Yes | AI-generated summary, key concepts, definitions & revision points |
| `POST` | `/api/v1/tutor/practice-questions` | Yes | Generate MCQ/short/conceptual questions with on-request explanations |

---

## 6. Career Goals & Personalized Planning (`career_routes.py`)

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` / `PATCH` | `/api/v1/career/profile` | Yes | Get or update optional student career interests & learning preferences |
| `GET` | `/api/v1/career/catalog` / `/{career_id}` | No | Curated educational career explorer dataset |
| `GET` / `POST` / `PATCH` / `DELETE` | `/api/v1/career/skills` | Yes | Self-assessed skills inventory & gaps (`PATCH`/`DELETE /{skill_id}`) |
| `GET` / `POST` / `PATCH` / `DELETE` | `/api/v1/career/goals` | Yes | Career goals CRUD with Study Hub subject links (`GET`/`PATCH`/`DELETE /{goal_id}`) |
| `POST` | `/api/v1/career/guidance` / `/compare` | Yes | AI career exploration guidance (approved memory only) & side-by-side comparison |
| `POST` / `GET` / `PATCH` / `DELETE` | `/api/v1/career/roadmaps/generate` | Yes | Generate preview (`pending_approval`), list, edit, delete, or idempotently `/approve` |
| `POST` / `PATCH` / `DELETE` | `/api/v1/career/roadmaps/{id}/milestones` | Yes | Milestone CRUD (`PATCH`/`DELETE /milestones/{id}` auto-updates goal progress) |

---

## 7. Notifications, Reminders & Preferences (`notification_routes.py`)

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/v1/notifications` | Yes | List notifications (`notification_type`, `is_read`, `limit`) |
| `GET` | `/api/v1/notifications/unread-count` | Yes | Get unread notification count |
| `PATCH` | `/api/v1/notifications/{notification_id}/read` | Yes | Mark notification as read (`read_at` set) |
| `POST` | `/api/v1/notifications/mark-all-read` | Yes | Mark all owned notifications read |
| `DELETE` | `/api/v1/notifications/{notification_id}` | Yes | Delete owned notification (`204`) |
| `GET` / `POST` | `/api/v1/reminders` | Yes | List (`status` filter) / create timezone & recurrence-validated reminders |
| `GET` / `PATCH` / `DELETE` | `/api/v1/reminders/{reminder_id}` | Yes | Get, edit, or delete owned reminder |
| `POST` | `/api/v1/reminders/{reminder_id}/cancel` | Yes | Cancel scheduled reminder (`status=cancelled`) |
| `GET` / `PATCH` / `POST` | `/api/v1/notification-preferences[/reset]` | Yes | Manage category toggles, lead time (`60`/`720`/`1440`), timezone, quiet hours, voice |
| `GET` / `POST` | `/api/v1/reminders` | Yes | List / create reminders |
| `DELETE` | `/api/v1/reminders/{reminder_id}` | Yes | Delete owned reminder (`204`) |
| `GET` | `/api/v1/memory` | Yes | List / search (`?q=`) personal memories |
| `POST` | `/api/v1/memory` | Yes | Create memory (enforces `memory_enabled`, else `403`) |
| `PATCH` / `DELETE` | `/api/v1/memory/{memory_id}` | Yes | Toggle/edit or delete owned memory |
| `GET` / `POST` | `/api/v1/memories` | Yes | List (filter `category`, `status`, `q`) / create memory (`pending_approval` or `approved`; rejects secrets & duplicates) |
| `GET` / `PATCH` / `DELETE` | `/api/v1/memories/{memory_id}` | Yes | Get, edit, or delete owned memory |
| `POST` | `/api/v1/memories/{memory_id}/approve` | Yes | Approve pending memory (`approved_at` set, `enabled=true`) |
| `POST` | `/api/v1/memories/{memory_id}/reject` | Yes | Reject pending memory (`status=rejected`, `enabled=false`) |
| `POST` | `/api/v1/memories/{memory_id}/disable` | Yes | Disable memory (`status=disabled`, excluded from AI) |
| `POST` | `/api/v1/memories/{memory_id}/enable` | Yes | Re-enable disabled memory (`409` if rejected) |
| `POST` | `/api/v1/memories/clear` | Yes | Clear all owned memories (requires `{"confirm": true}`) |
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
| `DELETE` | `/api/v1/conversations/{conversation_id}/messages` | Yes | Clear all messages in an owned conversation (`204`) |
| `POST` | `/api/v1/conversations/{conversation_id}/messages` | Yes | Save user prompt (auto-titles `New Conversation`), pass recent history + consented memories to AI provider, return `503` on provider failure, or emit `pending_approval` action proposal |
| `POST` | `/api/v1/actions/{proposal_id}/approve` | Yes | Execute allowlisted tool (`create_task` or `create_reminder`) and mark `completed` |
| `POST` | `/api/v1/actions/{proposal_id}/cancel` | Yes | Mark proposal `cancelled` without mutating database |
| `GET` | `/api/v1/projects` | Yes | List user's projects and nested project tasks |
| `POST` | `/api/v1/projects` | Yes | Create project (`name`, `subtitle`, `description`, `status`, `target_date`, `stack`) |
| `GET` | `/api/v1/projects/{project_id}` | Yes | Get single owned project with tasks |
| `PATCH` | `/api/v1/projects/{project_id}` | Yes | Update owned project metadata, status, or target date |
| `DELETE` | `/api/v1/projects/{project_id}` | Yes | Delete owned project and its tasks (`204`) |
| `POST` | `/api/v1/projects/{project_id}/tasks` | Yes | Add project task and recalculate `project_progress` |
| `PATCH` | `/api/v1/projects/{project_id}/tasks/{task_id}` | Yes | Update/toggle project task and recalculate `project_progress` |
| `DELETE` | `/api/v1/projects/{project_id}/tasks/{task_id}` | Yes | Delete project task (`204`) and recalculate `project_progress` |
| `GET` | `/api/v1/habits` | Yes | List user's daily habits with `streak_days` and `progress` |
| `POST` | `/api/v1/habits` | Yes | Create habit (`name`, `target_days`) |
| `PATCH` | `/api/v1/habits/{habit_id}` | Yes | Update/toggle `completed_today`, updating `streak_days`, `completed_count`, `progress` |
| `DELETE` | `/api/v1/habits/{habit_id}` | Yes | Delete owned habit (`204`) |
| `GET` | `/api/v1/goals` | Yes | List user's personal goals |
| `POST` | `/api/v1/goals` | Yes | Create personal goal (`title`, `status`, `target_date`, `progress`) |
| `PATCH` | `/api/v1/goals/{goal_id}` | Yes | Update owned personal goal |
| `DELETE` | `/api/v1/goals/{goal_id}` | Yes | Delete owned personal goal (`204`) |

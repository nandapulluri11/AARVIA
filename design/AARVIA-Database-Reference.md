# AARVIA Database Reference (Phase 3.2)

**ORM:** SQLAlchemy 2.x (`backend/app/models/entities.py`)  
**Migrations:** Alembic (`backend/migrations/versions/0001_initial_schema.py`)  
**Target Production Engine:** PostgreSQL (`postgresql+psycopg://...`)  
**Automated Test Engine:** Isolated SQLite `:memory:`

---

## 1. Schema Overview (26 Tables)

All primary keys use UUID strings (`36` chars), foreign keys cascade on user deletion where appropriate, and timestamps are stored in UTC.

| Domain | Tables |
|---|---|
| **Identity & Preferences** | `users`, `student_profiles`, `user_preferences` |
| **AI & Memory** | `conversations`, `messages`, `ai_action_proposals`, `memories` |
| **Study Hub & Tutor** | `subjects`, `syllabus_topics`, `timetable_entries`, `assignments`, `exams`, `study_sessions` |
| **Personal Life** | `tasks`, `habits`, `goals` |
| **Career & Projects** | `career_goals`, `skills`, `user_skills`, `learning_roadmaps`, `projects`, `project_milestones`, `project_tasks` |
| **Reminders & Files** | `reminders`, `notifications`, `uploaded_files` |

---

## 2. Key Relationships & Ownership

- **`users` (root):** Holds `email` (unique, lowercased), `password_hash` (Argon2id), and 1:1 relationships to `student_profiles` and `user_preferences`.
- **1:N User-Owned Entities:** `conversations`, `memories`, `subjects`, `assignments`, `exams`, `study_sessions`, `tasks`, `habits`, `goals`, `career_goals`, `user_skills`, `learning_roadmaps`, `projects`, `reminders`, `notifications`, `uploaded_files` all carry `user_id` FK -> `users.id`.
- **Nested Hierarchies:**
  - `conversations` -> `messages`, `ai_action_proposals`
  - `subjects` -> `syllabus_topics`, `timetable_entries`
  - `projects` -> `project_milestones`, `project_tasks`
  - `skills` (catalog) <- `user_skills` -> `users`

---

## 3. Migration Commands

```bash
cd backend
alembic upgrade head
```

> **Environment Note:** `alembic upgrade head` has been verified locally against SQLite (`0001_initial_schema`). Because PostgreSQL (`psql`) is not installed on the current development machine, live PostgreSQL server migration execution should be run once PostgreSQL is provisioned.

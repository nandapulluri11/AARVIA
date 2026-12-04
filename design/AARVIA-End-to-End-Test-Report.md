# AARVIA End-to-End Test Report (Phase 5.2 & 5.3)

**Scope:** All 10 Student Journeys across Backend API (`backend/tests/test_aarvia_api.py`) and Frontend UI (`src/test/aarvia.test.tsx`).

---

## 1. Student Journeys Verified

| Journey | Coverage & Result | Notes / Limitations |
|---|---|---|
| **1. New Student Registration** | **Passed** | `POST /api/v1/auth/register` (`201`), duplicate email (`409`), client-side password validation (`>= 8` chars) fixed in `AuthOnboardingPage.tsx` |
| **2. Existing Student Login** | **Passed** | Valid login (`200`), wrong password (`401`), invalid JWT (`401`), rate limiting (`429`) |
| **3. Dashboard** | **Passed** | Greeting, KPIs, Tasks, Exams, `AARVIA Suggests` approval, `/api/v1/dashboard/overview` aggregation; frontend uses `sampleData.ts` when offline |
| **4. Study Hub** | **Passed** | Subjects, Assignments, Exams CRUD + ownership (`201`/`200`); `StudyHubPage` verified in Vitest |
| **5. Personal Life Manager** | **Passed** | Tasks CRUD + completion toggle (`201`/`200`/`204`), `PersonalLifePage` navigation verified |
| **6. AI Companion** | **Passed** | Conversation create/list/message, `[Mock AI]` labelling (`is_mock: true`), Propose → Approve → Execute, `409` on cancelled re-approval |
| **7. Personal Memory** | **Passed** | Create/list/delete, `403` block when `memory_enabled=false`, user-scoped retrieval |
| **8. Reminders** | **Passed** | Reminders CRUD (`201`/`204`), `Smart Reminders` UI verified; push/email delivery disabled (`SMTP_ENABLED=false`) |
| **9. Career & Projects** | **Passed** | `CareerGoal` & `Project` API persistence + `CareerHubPage` / `ProjectsPage` UI navigation verified |
| **10. Settings & Privacy** | **Passed** | Profile/language update (`TE`), password change + re-login, data export (`/users/me/export`), disposable account deletion (`DELETE /users/me` -> `401`) |

## 2. Database Environment Note

All 9 backend E2E/integration tests passed against isolated SQLite `:memory:`. Live PostgreSQL 18 testing remains **Environment-Blocked** (`fe_sendauth: no password supplied`).

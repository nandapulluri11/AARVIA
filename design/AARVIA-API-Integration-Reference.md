# AARVIA API Integration Reference (Proposed Contracts)

**Phase:** 2.10 · **Date:** December 3, 2026

> [!IMPORTANT]
> No backend service exists in this repository yet. All endpoints below are **proposed FastAPI integration contracts** for Phase 3; the frontend currently uses `src/data/sampleData.ts` and `src/services/aiService.ts` (`isMockMode: true`).

| Domain | Proposed Endpoint | Method | Frontend Consumer |
|---|---|---|---|
| **Auth** | `/api/v1/auth/login`, `/register`, `/forgot-password` | `POST` | `AuthOnboardingPage` |
| **User Profile** | `/api/v1/users/me` | `GET`, `PATCH` | `AppShell`, `SettingsPage` |
| **Conversations & AI** | `/api/v1/conversations`, `/api/v1/conversations/:id/messages` | `GET`, `POST`, `DELETE` | `AICompanionPage`, `aiService.ts` |
| **AI Action Approval** | `/api/v1/actions/:id/approve`, `/cancel` | `POST` | `AIActionApprovalCard` |
| **Study Hub** | `/api/v1/studies/subjects`, `/assignments`, `/exams`, `/timetable` | `GET`, `POST`, `PATCH` | `StudyHubPage`, `DashboardPage` |
| **AI Tutor** | `/api/v1/tutor/ask`, `/tutor/upload`, `/tutor/quiz` | `POST` | `AITutorPage` |
| **Career Hub** | `/api/v1/career/goals`, `/skills`, `/roadmap` | `GET`, `POST`, `PATCH` | `CareerHubPage` |
| **Projects** | `/api/v1/projects`, `/projects/:id/milestones` | `GET`, `POST`, `PATCH` | `ProjectsPage` |
| **Personal Life & Tasks** | `/api/v1/tasks`, `/habits`, `/goals` | `GET`, `POST`, `PATCH` | `PersonalLifePage`, `DashboardPage` |
| **Reminders** | `/api/v1/reminders`, `/reminders/:id/approve` | `GET`, `POST`, `DELETE` | `RemindersPage` |
| **Personal Memory** | `/api/v1/memory`, `/memory/:id`, `/memory/settings` | `GET`, `PATCH`, `DELETE` | `MemoryPage`, `SettingsPage` |
| **Privacy & Export** | `/api/v1/users/me/export`, `/api/v1/users/me` | `GET`, `DELETE` | `SettingsPage` |

# AARVIA V1 Release Readiness Checklist (Phase 12)

Statuses: **PASS** · **BLOCKED** · **NOT VERIFIED**

## Security
- [x] **PASS** — Authentication verified (Argon2id, HS256 JWT, rate limiting on `/auth/*`, production `JWT_SECRET_KEY` validator).
- [x] **PASS** — Authorization & cross-user isolation verified across Conversations, Memories, Study Hub, Study Resources, Career Hub, Notifications, and Reminders (`404` on cross-user access).
- [x] **PASS** — File security verified (PDF/TXT/DOCX signature & XXE checks, `5 MB` cap, UUID private storage, path-traversal guard, file+DB deletion).
- [x] **PASS** — AI privacy controls verified (untrusted-document framing, approved+enabled memory filtering, no secrets in frontend).
- [x] **PASS** — Secrets protected (`.gitignore` excludes `.env`, `private_uploads/`, `*.db`).

## Backend
- [x] **PASS** — Full Pytest suite (`16` tests across `test_aarvia_api.py` & `test_aarvia_ai_eval.py`) passed on isolated SQLite `:memory:`.
- [x] **PASS** — Database models & Alembic migrations `0001`–`0006` (`upgrade head` → `downgrade base` → `upgrade head`) verified on SQLite.
- [ ] **BLOCKED** — Live PostgreSQL migration & integration tests (`fe_sendauth: no password supplied` on local PostgreSQL 18).
- [x] **PASS** — Error handling (`jsonable_encoder` `422`, safe `503` on provider/DB failure) & scheduler (`process_due_reminders`, quiet hours, recurrence, deduplication) verified.

## Frontend
- [x] **PASS** — TypeScript (`tsc --noEmit`), Vite production build (chunked vendor bundles), and Vitest (`14` tests) passed.
- [x] **PASS** — Main routes, forms, confirmation modals, responsive classes, and accessibility landmarks/fallbacks verified in JSDOM.
- [ ] **NOT VERIFIED** — Live Chromium Playwright, `axe-core` CLI, and Lighthouse runs (tools not installed in `node_modules`).

## AI
- [x] **PASS** — AI evaluation suite (`test_aarvia_ai_eval.py`) verified document grounding, missing-context handling, malicious-instruction resilience, and `503` timeout handling under `MockAIProvider`.
- [ ] **BLOCKED** — Live external LLM API call (`AI_API_KEY` not configured; `AI_MOCK_MODE=true` active).

## Deployment
- [x] **PASS** — Environment templates (`.env.example`, `backend/.env.example`), Dockerfiles, `nginx.conf`, `docker-compose.yml`, CI/CD workflows, and scheduler worker (`python -m app.integrations.scheduler`) documented and statically validated.
- [ ] **BLOCKED** — Docker runtime build/compose test (`docker` CLI unavailable locally) and live PostgreSQL backup/restore test.

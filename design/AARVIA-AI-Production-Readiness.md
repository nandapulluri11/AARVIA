# AARVIA AI Production Readiness (Phase 4.10 & 4.11)

## 1. AI Provider Readiness

- **Current State:** `AI_MOCK_MODE=true` (`MockAIProvider` active). No `AI_API_KEY` is configured.
- **Safety Guarantee:** `Settings.effective_ai_mock_mode` (`backend/app/core/config.py`) returns `True` whenever `AI_MOCK_MODE=true` **or** `AI_API_KEY` is empty, preventing mock mode from masquerading as live AI.
- **Tool Execution Safety:** AI responses cannot mutate database state directly. Only allowlisted tools (`create_task`, `create_reminder`) are stored as `pending_approval` and executed upon explicit user `POST /api/v1/actions/{id}/approve` (`409` enforced on already-cancelled proposals).
- **Future Activation:** Set `AI_MOCK_MODE=false`, `AI_PROVIDER=openai_compatible`, `AI_BASE_URL`, `AI_MODEL`, and server-side `AI_API_KEY` in `backend/.env`.

## 2. Email & Notification Readiness (Phase 4.11)

- **Current State:** `SMTP_ENABLED=false`, `SMTP_HOST=""` (`backend/.env.example`).
- **`/auth/forgot-password`:** Rate-limited and non-leaking; returns `{"accepted": true, "email_configured": false, ...}` so users and operators are never misled into thinking an email was sent when SMTP is unconfigured.
- **Future Activation:** Configure an SMTP/transactional provider (SES, Postmark, Resend) with signed short-lived reset tokens before enabling password reset emails.

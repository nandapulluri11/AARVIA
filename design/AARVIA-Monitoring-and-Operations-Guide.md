# AARVIA Monitoring & Operations Guide (Phase 4.6)

## 1. Structured Logging & Correlation IDs

- Implemented in `backend/app/core/logging.py` and `backend/app/main.py`:
  - Every HTTP request receives or propagates `X-Request-ID` via `request_id_ctx` (`ContextVar`), formatted as `%(asctime)s %(levelname)s [%(name)s] [req=%(request_id)s] %(message)s`.
  - Passwords, JWT tokens, `AI_API_KEY`, and `DATABASE_URL` credentials are never logged.

## 2. Health & Readiness Endpoints

| Endpoint | Purpose | Success | Failure |
|---|---|---|---|
| `GET /health` | Lightweight liveness probe | `200 {"status": "ok", "service": "AARVIA"}` | Process down |
| `GET /ready` | Database readiness (`SELECT 1`) | `200 {"status": "ready"}` | `503 {"status": "not_ready"}` (no stack trace) |
| `GET /api/v1/health` | API version + AI mode visibility | `200 {"status": "ok", "ai_mock_mode": ...}` | Process down |

## 3. Production Monitoring Integration Points

No external paid APM or error tracker is installed yet. Before public launch, connect:
- **Error Tracking:** Sentry (`sentry-sdk[fastapi]`) for backend exceptions and `@sentry/react` around `ErrorBoundary` (`src/components/ui/ErrorBoundary.tsx`).
- **Metrics / Uptime:** Scrape `/health` and `/ready` every 30s; alert on `5xx` rate, `/ready` `503`, and elevated `/api/v1/auth/*` `429` responses.

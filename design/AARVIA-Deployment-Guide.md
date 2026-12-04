# AARVIA Deployment Guide (Phase 4.9)

**Status:** Provider-neutral deployment architecture & container definitions ready; **no public cloud deployment has been performed**.

---

## 1. Prerequisites

- Managed PostgreSQL 16+ (or PostgreSQL 18 locally) with TLS enabled in production.
- Container runtime (Docker / managed container platform) or Python 3.12+ + Node 22+ runtime.
- Domain & TLS certificate (managed by CDN / load balancer / reverse proxy).

## 2. Environment Configuration

Copy `.env.example` (root) and `backend/.env.example` (backend) and populate real secrets in your secret manager (never commit `.env`):

- `APP_ENV=production`
- `DATABASE_URL=postgresql+psycopg://<user>:<password>@<host>:5432/aarvia`
- `JWT_SECRET_KEY=<32+ char cryptographically random secret>`
- `FRONTEND_ORIGIN=https://app.yourdomain.com`
- `AI_MOCK_MODE=true` (until `AI_API_KEY` is provisioned)
- `ENABLE_DOCS_IN_PROD=false`

## 3. Build, Migrate & Start Sequence

### Local Container Stack (Docker Compose)
```bash
cp .env.example .env
# Edit .env with local PostgreSQL password and JWT_SECRET_KEY
docker compose up -d --build
docker compose exec backend alembic upgrade head
```

### Manual / Managed Hosting Sequence
1. **Build Frontend:** `VITE_API_BASE_URL=https://api.yourdomain.com/api/v1 npm run build` -> deploy `dist/`.
2. **Install Backend:** `cd backend && pip install -e ".[postgres]"`.
3. **Run Migrations:** `alembic upgrade head`.
4. **Start API:** `uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 2`.
5. **Verify Health:** `GET /health` (`200 OK`) and `GET /ready` (`200 {"status": "ready"}`).

## 4. Rollback & Troubleshooting

1. Roll back the container image / release tag to the previous known-good version.
2. Only run `alembic downgrade -1` if a schema change is non-destructive and verified against staging backups.
3. Check `X-Request-ID` in structured backend logs and `GET /ready` (`503` indicates database connectivity failure).

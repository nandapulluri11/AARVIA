# AARVIA Production Architecture (Phase 4)

**Project:** AARVIA — More Than AI. A Companion for Life.  
**Stack:** React 19 + Vite + Nginx · FastAPI + Uvicorn · PostgreSQL 16/18 + SQLAlchemy 2.x + Alembic

---

## 1. Topology Overview

```
Browser / Mobile Client
   │  HTTPS (TLS 1.2+)
   ▼
Reverse Proxy / Nginx (Dockerfile.frontend + nginx.conf)
   ├── Static SPA Assets (/usr/share/nginx/html, CSP + Security Headers)
   └── /api/* ──▶ FastAPI Backend (backend/Dockerfile, non-root user `aarvia`)
                      ├── Middleware: X-Request-ID, 1 MB Body Limit, CORS Allowlist, Security Headers
                      ├── Connection Pool: SQLAlchemy (pool_size=10, max_overflow=20, pool_pre_ping=True)
                      ├── PostgreSQL (internal network only; never exposed publicly)
                      └── Server-Side AI Provider (MockAIProvider / OpenAICompatibleProvider)
```

## 2. Key Production Design Decisions

- **Stateless API & In-Memory Frontend JWT:** Frontend keeps the bearer token in memory (`src/services/apiClient.ts`) rather than `localStorage`.
- **Network Isolation:** In `docker-compose.yml`, PostgreSQL runs on an internal Docker bridge network without host port exposure.
- **Provider-Neutral Hosting:** Frontend builds to static `dist/`, backend runs as a standard ASGI container (`uvicorn app.main:app --workers 2`), and database migrations run via `alembic upgrade head`.

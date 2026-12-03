# AARVIA Backend Architecture (Phase 3)

**Project:** AARVIA — More Than AI. A Companion for Life.  
**Stack:** Python 3.14 · FastAPI · SQLAlchemy 2.x · Alembic · Argon2id · PyJWT · HTTPX · Pydantic v2

---

## 1. High-Level Architecture

The AARVIA backend (`backend/`) is a modular FastAPI service designed to power the React 19 web frontend and future mobile clients through a versioned REST API (`/api/v1`).

```
React / Mobile Client
   │  HTTPS + Bearer JWT
   ▼
FastAPI Application (backend/app/main.py)
   ├── Middleware: CORS (FRONTEND_ORIGIN), Global Exception Handlers, Logging
   ├── Health Probes: GET /health, GET /ready (DB connectivity)
   └── API Router (/api/v1)
          ├── auth_users.py   (/auth/*, /users/me*, /dashboard/overview)
          ├── modules.py      (/tasks, /studies/*, /reminders, /memory, /projects, /career/goals, /habits, /goals)
          └── ai_routes.py    (/conversations*, /actions/{id}/approve, /actions/{id}/cancel)
                 │
                 ├── SQLAlchemy 2.x ORM (26 tables) ──▶ PostgreSQL (prod) / SQLite (tests)
                 └── AI Provider Abstraction (integrations/ai/provider.py)
                        ├── MockAIProvider (default when AI_MOCK_MODE=true or no key)
                        └── OpenAICompatibleProvider (server-side HTTPX client)
```

---

## 2. Directory Structure

```text
backend/
├── .env.example
├── alembic.ini
├── pyproject.toml
├── migrations/
│   ├── env.py
│   └── versions/
│       └── 0001_initial_schema.py
├── app/
│   ├── main.py
│   ├── api/
│   │   ├── dependencies.py       # get_current_user (JWT sub resolution)
│   │   └── router.py             # /api/v1 router + /api/v1/health
│   ├── api_routes/
│   │   ├── auth_users.py         # Auth, profile, preferences, export, delete, dashboard overview
│   │   ├── modules.py            # Student productivity & academic domain CRUD
│   │   └── ai_routes.py          # Conversations, AI chat, Propose -> Approve -> Execute
│   ├── core/
│   │   ├── config.py             # Pydantic settings & effective_ai_mock_mode
│   │   ├── database.py           # SQLAlchemy engine, SessionLocal, get_db
│   │   ├── exceptions.py         # Safe error handlers (no stack trace leaks)
│   │   ├── logging.py            # Structured logging setup
│   │   └── security.py           # Argon2id hashing, PyJWT HS256, AuthRateLimiter
│   ├── integrations/
│   │   └── ai/
│   │       └── provider.py       # LLMProvider, MockAIProvider, OpenAICompatibleProvider
│   ├── models/
│   │   ├── __init__.py
│   │   └── entities.py           # 26 SQLAlchemy 2.x entity models
│   └── schemas/
│       └── aarvia.py             # Strict Pydantic v2 request/response schemas
└── tests/
    └── test_aarvia_api.py        # Isolated SQLite :memory: API & security test suite
```

---

## 3. Core Architectural Principles

1. **Strict Ownership Isolation:** Every user-owned query and mutation resolves `user_id` exclusively from the validated JWT `sub` claim via `get_current_user`. Cross-user access returns `404 Not Found` (`_get_owned_or_404`).
2. **Server-Side Secret Boundary:** LLM API keys (`AI_API_KEY`) and `JWT_SECRET_KEY` reside exclusively in backend environment configuration and are never exposed to `VITE_*` frontend variables.
3. **Human-in-the-Loop AI Tool Safety:** AI cannot directly mutate user state. It emits `AIActionProposalRecord` rows with `state="pending_approval"`. Only explicit user calls to `POST /api/v1/actions/{proposal_id}/approve` persist allowlisted changes (`create_task`, `create_reminder`).
4. **Memory Consent Enforcement:** `POST /api/v1/memory` blocks memory creation (`403 Forbidden`) when `user.preferences.memory_enabled` is `false`. AI chat injects only memories where both `user.preferences.memory_enabled` and `Memory.enabled` are `true`.
5. **Graceful Degradation:** When `AI_MOCK_MODE=true` or `AI_API_KEY` is unset, `MockAIProvider` serves deterministic `[Mock AI]` responses clearly flagged with `is_mock: true`. External LLM failures fall back cleanly without crashing the endpoint.

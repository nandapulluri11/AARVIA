# AARVIA Backend Setup Guide (Phase 3)

## 1. Prerequisites

- **Python:** 3.11+ (verified on Python 3.14.6)
- **Node.js:** 20+ (verified on Node v24.13.0)
- **PostgreSQL:** Recommended for production/persistent local runs (optional for automated tests, which run against isolated SQLite `:memory:`)

---

## 2. Environment Configuration

Copy `backend/.env.example` to `backend/.env` and customize values:

```env
APP_ENV=development
DATABASE_URL=postgresql+psycopg://aarvia:aarvia@localhost:5432/aarvia
JWT_SECRET_KEY=replace-with-32-plus-char-random-secret
FRONTEND_ORIGIN=http://localhost:5173
AI_MOCK_MODE=true
```

---

## 3. Installation & Database Migration

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -e ".[dev]"
alembic upgrade head
```

---

## 4. Running Backend & Frontend

**Terminal 1 — FastAPI Backend (port 8000):**
```powershell
cd backend
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```

**Terminal 2 — Vite Frontend (port 5173):**
```powershell
npm run dev
```

API docs are available at `http://localhost:8000/docs`.

---

## 5. Verification Commands

**Backend Tests:**
```powershell
cd backend
.\.venv\Scripts\pytest.exe tests/test_aarvia_api.py -v
```

**Frontend Checks:**
```powershell
npm run typecheck
npm run build
npm run test
```

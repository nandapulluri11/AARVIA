# AARVIA — More Than AI. A Companion for Life.

AI-powered Student Companion Platform for college students, unifying Study Hub, AI Companion, AI Tutor, Career Hub, Project Assistant, Personal Life Manager, Smart Reminders, and Personal Memory.

## Quick Start

### Frontend (React 19 + Vite + Tailwind v4)
```bash
npm install
npm run dev
```

### Backend (FastAPI + SQLAlchemy 2.x + Alembic)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -e ".[dev,postgres]"
alembic upgrade head
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```

### Reminder Scheduler Worker (Optional Background/Cron)
```powershell
cd backend
.\.venv\Scripts\python.exe -m app.integrations.scheduler
```

### Docker Compose (Full Stack)
```bash
cp .env.example .env
docker compose up -d --build
docker compose exec backend alembic upgrade head
```

## Available Scripts
- `npm run dev` — Start Vite dev server (`http://localhost:5173`)
- `npm run typecheck` — Run TypeScript compiler check (`tsc --noEmit`)
- `npm run build` — Build production bundle (`tsc -b && vite build`)
- `npm run test` — Run Vitest unit & integration tests (`vitest run`)
- `.\.venv\Scripts\pytest.exe tests/test_aarvia_api.py -v` — Run FastAPI backend test suite (inside `backend/`)

## Project Structure
- `src/` — React 19 + TypeScript + Tailwind CSS v4 frontend (`src/services/apiClient.ts`, `src/services/aarviaApi.ts`, `src/services/aiService.ts`)
- `backend/` — FastAPI backend, 26 SQLAlchemy 2.x models, Alembic migrations, Argon2id + JWT auth, and server-side AI provider abstraction (`MockAIProvider` / `OpenAICompatibleProvider`)
- `design/` — Brand guidelines, design tokens, wireframes, high-fidelity SVGs/PNGs, frontend/backend architecture & API reference docs
- `assets/brand/` — Approved AARVIA Variation A & B logo and app icon assets

> **Environment Note:** By default, `backend/.env.example` configures `AI_MOCK_MODE=true` (`MockAIProvider`) when no live `AI_API_KEY` is present, and automated backend tests run against isolated SQLite `:memory:` when a local PostgreSQL server is not provisioned. See [design/AARVIA-Backend-Setup-Guide.md](design/AARVIA-Backend-Setup-Guide.md) for full configuration details.

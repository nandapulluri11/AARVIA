# AARVIA
### More Than AI. A Companion for Life.

AARVIA is an AI-powered student companion designed to make student life easier.

It brings studying, AI assistance, career planning, personal organization, and reminders together in one platform.

## Features

- **AI Companion** – Chat with AI and save useful memories.
- **Study Hub** – Manage subjects, assignments, exams, and study plans.
- **AI Tutor** – Upload study materials and ask questions.
- **Career Hub** – Explore careers, skills, and learning roadmaps.
- **Projects & Personal Life** – Track projects, project tasks, daily habits, and personal goals.
- **Smart Reminders** – Organize tasks, schedules, and notifications.
- **Voice Support** – Talk to the AI Tutor and listen to responses.

## Technology

- Frontend: React, TypeScript, Vite, Tailwind CSS
- Backend: Python, FastAPI
- Database: PostgreSQL
- ORM: SQLAlchemy
- Migrations: Alembic

## Getting Started

### 1. Frontend

```bash
npm install
npm run dev
```

Open: http://localhost:5173

### 2. Backend

Open a new terminal:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -e ".[dev,postgres]"
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

Backend API: http://localhost:8000

### 3. Reminder Scheduler (Optional)

Open another terminal:

```powershell
cd backend
python -m app.integrations.scheduler
```

## Useful Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start frontend |
| `npm run build` | Build frontend |
| `npm run typecheck` | Check TypeScript |
| `npm run test` | Run frontend tests |
| `alembic upgrade head` | Apply database migrations |
| `pytest -v` | Run backend tests |

## Project Structure

```text
AARVIA/
├── src/          # Frontend application
├── backend/      # Backend API and database
├── design/       # Design and documentation
├── assets/       # Logos and brand assets
└── README.md
```

## Environment Setup

Configure your backend environment variables before running the application.

By default, AARVIA can use a mock AI provider when a live AI API key is not configured.

For PostgreSQL and live AI functionality, configure the required credentials in your backend environment.

See `design/AARVIA-Backend-Setup-Guide.md` for more details.

## Project Status

**AARVIA V1 – Ready for controlled beta/staging preparation.**

Live PostgreSQL, AI provider, and deployment checks must be completed before production release.

---

**Built with the vision of making student life simpler, smarter, and more organized.**
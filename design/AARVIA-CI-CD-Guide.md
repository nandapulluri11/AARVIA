# AARVIA CI/CD Guide (Phase 4.8)

**Workflows:** `.github/workflows/ci.yml` and `.github/workflows/cd.yml`  
**Remote:** `https://github.com/nandapulluri11/AARVIA.git`

---

## 1. Continuous Integration (`.github/workflows/ci.yml`)

Triggered on `push` and `pull_request` to `main` and `develop`:
- **Frontend job:** `npm ci` → `npm run typecheck` → `npm run test` → `npm run build` (Node 22).
- **Backend job:** `pip install -e ".[dev,postgres]"` → `alembic upgrade head` (SQLite check) → `pytest tests/test_aarvia_api.py -v` (Python 3.12).

## 2. Continuous Deployment (`.github/workflows/cd.yml`)

- Triggered **manually** via `workflow_dispatch` with `environment` choice (`staging` | `production`).
- Uses GitHub Environments (`environment: ${{ inputs.environment }}`) for required reviewer approvals and protected secrets (`DATABASE_URL`, `JWT_SECRET_KEY`).
- Validates container builds (`backend/Dockerfile`, `Dockerfile.frontend`) without auto-deploying to any cloud provider.

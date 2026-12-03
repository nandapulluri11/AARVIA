# AARVIA Setup and Run Guide

**Phase:** 2.10 · **Date:** December 3, 2026

## Prerequisites
- **Node.js:** v20+ (verified on `v24.13.0`)
- **npm:** v10+ (verified on `11.16.0`)

## Commands (Verified in `package.json`)

```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev

# 3. Run TypeScript typecheck
npm run typecheck

# 4. Run production build
npm run build

# 5. Run Vitest unit & integration tests
npm run test
```

## Environment Variables
Copy `.env.example` to `.env.local` if customizing the API URL:
- `VITE_APP_NAME=AARVIA`
- `VITE_API_BASE_URL=http://localhost:8000/api/v1` (placeholder for Phase 3)
- `VITE_USE_MOCK_DATA=true`

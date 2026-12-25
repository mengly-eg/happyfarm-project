# HappyFarm

A farm management platform for small-scale farmers to track produce batches, monitor spoilage risk, log quality checks, and browse agricultural equipment from local tool sellers.

## Architecture

- **Frontend:** Vue 3 + TypeScript + Vite + Pinia + Vue Router (`frontend/`)
- **Mock API (M1):** `json-server` serving `frontend/db.json` (replaced by NestJS + PostgreSQL in Weeks 6–7)

## Run It Locally (M1 Frontend Prototype)

Requires Node.js 22+ (or 24 LTS).

```bash
cd frontend
npm install
npm run api     # Terminal 1: mock API on http://localhost:3000
npm run dev     # Terminal 2: Vue app on http://localhost:5173
```

### Other Useful Commands

```bash
cd frontend
npm test        # Run Vitest unit tests
npm run check   # Run TypeScript type checking
npm run lint    # Run oxlint and ESLint
npm run build   # Type-check and build production bundle
```

> Note: `frontend/db.json` updates when you create batches, quality checks, or equipment listings via the mock API. Run `git checkout frontend/db.json` to reset it.

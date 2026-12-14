# Local Development Setup

## Prerequisites
- **Node.js:** v22+ (tested on v24.13.0)
- **pnpm:** v11+
- **Python:** 3.12+
- **uv:** 0.13+
- **PostgreSQL:** 16+ (or Docker)
- **Redis:** 7+ (or Docker)
- **Docker & Docker Compose** (optional for containerized local stack)

## 1. Environment Configuration
```bash
cp .env.example .env
```
Update `DATABASE_URL` and `REDIS_URL` in `.env` if your local PostgreSQL/Redis ports or credentials differ.

## 2. Install Dependencies
```bash
# Frontend & shared packages
pnpm install

# Backend Python environment
cd apps/api
uv sync --extra dev
```

## 3. Run Database Migrations
```bash
cd apps/api
uv run alembic upgrade head
```

## 4. Start Development Services
In separate terminals:
```bash
# Terminal 1: Backend API
cd apps/api
uv run uvicorn app.main:app --reload --port 8000

# Terminal 2: Frontend Web
pnpm dev:web
```

Or with Docker Compose:
```bash
docker compose up -d --build
# Include optional Celery worker & scheduler:
docker compose --profile worker up -d
```

## 5. Run Checks & Tests
```bash
# Backend
cd apps/api
uv run ruff check .
uv run pytest -v

# Frontend
pnpm lint:web
pnpm typecheck:web
pnpm test:web
pnpm build:web
```

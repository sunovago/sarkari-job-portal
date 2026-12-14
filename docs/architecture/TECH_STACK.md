# Technology Stack

## Frontend (`apps/web`)
- **Framework:** Next.js 15 (App Router, `output: "standalone"`)
- **Language:** TypeScript (strict mode, `noUncheckedIndexedAccess`, `noImplicitOverride`)
- **UI & Styling:** React 19, Tailwind CSS 3.4, `tailwindcss-animate`, `class-variance-authority`, `lucide-react`, `next-themes`
- **Fonts:** `Inter` and `Noto Sans Devanagari` via `next/font/google`
- **Testing & Quality:** Vitest, Testing Library (`@testing-library/react`), ESLint (`eslint-config-next`), Prettier

## Backend (`apps/api`)
- **Framework:** FastAPI + Uvicorn
- **Language:** Python 3.12+
- **Validation & Settings:** Pydantic v2, `pydantic-settings`
- **Database & Migrations:** SQLAlchemy 2.x (async), `asyncpg`, Alembic
- **Cache & Queue:** `redis` (asyncio), Celery (profile-based worker/beat)
- **Security:** `pwdlib[argon2]`, `pyjwt`
- **Storage:** `boto3` (Cloudflare R2 S3-compatible interface)
- **Testing & Quality:** Pytest, `pytest-asyncio`, HTTPX, Ruff, `pip-audit`

## Infrastructure & Tooling
- **Monorepo:** `pnpm` workspaces (`apps/web`, `packages/*`) + `uv` (`apps/api`)
- **Containers:** Docker, Docker Compose (development + production override), Nginx
- **CI/CD:** GitHub Actions (`.github/workflows/ci.yml`)
- **E2E Testing:** Playwright (`tests/e2e/`)

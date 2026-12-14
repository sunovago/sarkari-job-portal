# Sarkari Job Portal

An enterprise-grade, bilingual (**Hindi** primary `/hi`, **English** secondary `/en`) Government Jobs, Recruitment, Results, Admit Cards, Answer Keys, and Examination Information Portal built with **Next.js 15**, **FastAPI**, **PostgreSQL 16**, and **Redis 7**.

> **Disclaimer:** This is an independent, private information portal and is not affiliated with any government ministry, department, or recruitment board.

---

## Key Features

- **Bilingual Public Portal (`/hi` & `/en`)**: Server-rendered Next.js 15 App Router frontend with light/dark themes, responsive design, and full Hindi/English localization.
- **Core Recruitment Sections**: Dedicated listings and detail pages for **Latest Jobs**, **Results**, **Admit Cards**, **Answer Keys**, **Exams**, **Departments**, **State Jobs**, and **Qualifications**, backed by advanced search and multi-facet filtering.
- **Universal Dynamic Details Engine (Phase 13)**: Flexible content engine supporting custom content types, reusable templates, section presets, bilingual translations, content revisions, and slug history (`/admin/content/*` and `/[locale]/[slug]`).
- **Admin CMS & Granular RBAC**: Secure admin panel (`/admin`) featuring Argon2 password hashing, JWT + `AdminSession`, HttpOnly cookies with CSRF protection, 5-attempt login lockout, role-based access control, audit logs, media management, menus, and taxonomies.
- **Advertisement & Consent Management**: Configurable ad placements and campaigns with HTML sanitization, consent-gated AdSense/tracking, and deduplicated event analytics.
- **SEO & Google Indexing**: Dynamic `sitemap.xml` and `robots.txt`, `hreflang` alternates, `BreadcrumbList` and `WebPage` structured data, and `noindex` directives on search, filtered, and admin routes.
- **Production-Ready Infrastructure**: Hardened Dockerfiles, Nginx reverse proxy configuration, Celery background workers, PostgreSQL backup/restore scripts, and operations/disaster-recovery runbooks.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | Next.js 15 (App Router, Turbopack), React 19, TypeScript 5.8, Tailwind CSS, `next-themes`, `lucide-react`, Vitest |
| **Backend** | FastAPI, Python 3.12+, SQLAlchemy 2.0 (async), `asyncpg`, Alembic, Pydantic v2, `pwdlib[argon2]`, PyJWT |
| **Data & Async** | PostgreSQL 16, Redis 7, Celery, `boto3` (Cloudflare R2 / S3-compatible object storage) |
| **Infra & QA** | Docker, Docker Compose, Nginx, GitHub Actions, Playwright, Ruff, ESLint, Prettier |

---

## Monorepo Structure

```text
.
├── apps/
│   ├── web/              # Next.js 15 App Router frontend & Admin UI
│   └── api/              # FastAPI backend, SQLAlchemy models, Alembic migrations & Celery tasks
├── packages/
│   ├── shared/           # Shared TypeScript types and locale constants
│   └── config/           # Shared TypeScript and Prettier configurations
├── infrastructure/       # Dockerfiles, Nginx config, and operational scripts
├── tests/                # Playwright E2E and cross-service integration tests
├── docs/                 # Architecture, API, database, security, SEO, and deployment docs
├── docker-compose.yml    # Local development stack (Postgres, Redis, API, Web, Celery)
├── docker-compose.prod.yml
└── Makefile              # Common dev, build, test, lint, and migration commands
```

---

## Quick Start

### Prerequisites
- **Node.js** v22+ and **pnpm** v11+
- **Python** 3.12+ and **uv**
- **PostgreSQL** 16+ and **Redis** 7+ (or **Docker & Docker Compose**)

### 1. Configure Environment
Copy the example environment file and adjust secrets/connection strings as needed:
```bash
cp .env.production.example .env
```

### 2. Install Dependencies
```bash
make install
# Or manually:
# pnpm install
# cd apps/api && uv sync --extra dev
```

### 3. Run Database Migrations
```bash
make migrate
# Or: cd apps/api && uv run alembic upgrade head
```

### 4. Start Development Servers
```bash
# Terminal 1: FastAPI backend (http://localhost:8000)
cd apps/api && uv run uvicorn app.main:app --reload --port 8000

# Terminal 2: Next.js frontend (http://localhost:3000)
pnpm dev:web
```

Or run the full stack with Docker Compose:
```bash
make docker-up
```

For detailed local setup instructions, see [docs/development/LOCAL_SETUP.md](docs/development/LOCAL_SETUP.md).

---

## Testing, Linting & Build

```bash
make test       # Run backend pytest suite and frontend Vitest suite
make lint       # Run ruff (API), ESLint (Web), and TypeScript typecheck
make format     # Format Python (ruff) and TypeScript/CSS (prettier)
make build      # Build the Next.js production bundle
```

---

## Documentation & Runbooks

- [System Architecture](docs/architecture/SYSTEM_ARCHITECTURE.md) & [Tech Stack](docs/architecture/TECH_STACK.md)
- [Database Design](docs/database/DATABASE_DESIGN.md) & [API Conventions](docs/api/API_CONVENTIONS.md)
- [Security Baseline](docs/security/SECURITY_BASELINE.md)
- [Production Deployment Guide](docs/deployment/PRODUCTION_DEPLOYMENT.md)
- [Production Operations Runbook](PRODUCTION_OPERATIONS_RUNBOOK.md)
- [Disaster Recovery Runbook](DISASTER_RECOVERY_RUNBOOK.md)
- [Local Development Setup](docs/development/LOCAL_SETUP.md)

---

## License

Licensed under the [MIT License](LICENSE).

# System Architecture (Phase 1)

## 1. Overview

The **Sarkari Job Portal** is an independent, private, bilingual (Hindi primary, English secondary) Government Jobs, Recruitment, Results, Admit Cards, Answer Keys, and Examination Information Portal.

Phase 1 (P1) establishes the production-oriented monorepo, frontend application shell, FastAPI backend service, PostgreSQL + Alembic foundation, Redis & Celery infrastructure, Cloudflare R2 storage abstraction, Docker Compose definitions, automated test suites, and CI/CD pipelines.

## 2. High-Level Component Architecture

```
Browser / Client
       │
       ▼
[ Nginx Reverse Proxy (Production) ]
       ├── /api/*  ──► [ FastAPI Backend (apps/api) ]
       │                    ├── PostgreSQL 16+ (SQLAlchemy 2.x Async + Alembic)
       │                    ├── Redis 7+ (Cache / Rate Limit / Celery Broker)
       │                    └── Cloudflare R2 (S3-compatible Private Storage)
       │
       └── /*      ──► [ Next.js App Router (apps/web) ]
                            ├── Bilingual Routes (/hi, /en)
                            ├── Server Components (default)
                            └── Centralized API Client (src/lib/api-client.ts)
```

## 3. Architectural Principles

- **Server-First Rendering:** Next.js App Router uses React Server Components by default; Client Components are isolated to interactive controls (`ThemeToggle`, `LanguageSwitcher`, `MobileNav`, `ErrorBoundary`).
- **Strict Separation of Concerns:** API routes (`apps/api/app/api/v1/`) delegate to service modules (`apps/api/app/modules/`) and infrastructure layers (`db/`, `core/`, `services/storage/`).
- **Liveness vs. Readiness:** `/api/v1/health/live` verifies process responsiveness without external I/O, while `/api/v1/health/ready` actively probes PostgreSQL and Redis.
- **No Unauthorized Claims:** The portal explicitly declares its independent private status in both Hindi and English UI components and never impersonates official government portals.

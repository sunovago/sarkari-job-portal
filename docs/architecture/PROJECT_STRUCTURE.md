# Project Structure

```text
.
├── .github/workflows/          # GitHub Actions CI pipeline
├── apps/
│   ├── api/                    # FastAPI backend
│   │   ├── app/
│   │   │   ├── api/            # Router, dependencies, and v1 endpoints
│   │   │   ├── core/           # Config, logging, exceptions, middleware, security, Redis, Celery
│   │   │   ├── db/             # SQLAlchemy Base, mixins, async session, startup probe
│   │   │   ├── models/         # Future Phase 2+ ORM models
│   │   │   ├── modules/        # Domain modules (health, system in P1)
│   │   │   ├── repositories/   # Future Phase 2+ data access repositories
│   │   │   ├── schemas/        # Future Phase 2+ shared Pydantic schemas
│   │   │   ├── services/       # Storage abstraction (Cloudflare R2)
│   │   │   └── utils/          # Shared backend utilities
│   │   ├── migrations/         # Alembic environment and versioned migrations
│   │   ├── tests/              # Pytest + HTTPX test suite
│   │   └── pyproject.toml      # Python dependencies and Ruff/Pytest config
│   └── web/                    # Next.js App Router frontend
│       ├── public/             # Static assets and public/locales/{hi,en}/common.json
│       ├── src/
│       │   ├── app/            # Root and [locale] routes (layout, page, loading, error, not-found)
│       │   ├── components/     # ui/, layout/, shared/
│       │   ├── config/         # Typed environment configuration
│       │   ├── features/       # Future Phase 2+ feature modules
│       │   ├── hooks/          # Shared React hooks
│       │   ├── i18n/           # Hindi/English dictionaries and config
│       │   ├── lib/            # API client and class-name utilities
│       │   ├── services/       # Typed API service wrappers
│       │   ├── styles/         # Tailwind CSS and theme variables
│       │   └── types/          # Shared TypeScript type exports
│       └── tests/              # Vitest component and i18n tests
├── docs/                       # Architecture, API, database, security, setup, deployment docs
├── infrastructure/
│   ├── docker/                 # Multi-stage non-root Dockerfiles (web, api)
│   ├── nginx/                  # Production reverse proxy config
│   └── scripts/                # Operational scripts
├── packages/
│   ├── config/                 # Shared TypeScript & Prettier base configs (@sarkari/config)
│   └── shared/                 # Shared TypeScript types & locale constants (@sarkari/shared)
├── tests/
│   ├── e2e/                    # Playwright E2E foundation
│   └── integration/            # Cross-service integration test directory
├── .env.example                # Documented environment variable template
├── docker-compose.yml          # Local/dev services (web, api, postgres, redis, optional worker)
├── docker-compose.prod.yml     # Production compose override with Nginx
└── Makefile                    # Standardized developer commands
```

## Structural Notes
- The workspace root (`d:\sun-jobs`) serves directly as the monorepo root.
- `apps/api/app/core/` also houses `redis.py` and `celery_app.py` alongside `config.py`, `logging.py`, `exceptions.py`, `middleware.py`, and `security.py` to keep all infrastructure singletons cohesive.

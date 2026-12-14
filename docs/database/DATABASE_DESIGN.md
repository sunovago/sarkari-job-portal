# Database Design & Conventions (Phase 1)

## 1. Phase 1 Foundation

In Phase 1, PostgreSQL is configured with SQLAlchemy 2.x (`asyncpg`) and Alembic migrations (`apps/api/migrations/`). No domain tables are created in P1 (`0001_initial_baseline` establishes the migration baseline).

### Shared Conventions (`apps/api/app/db/base.py`)
- **Primary Keys:** UUIDv4 via `UUIDPrimaryKeyMixin` (`UUID(as_uuid=True)`).
- **Timestamps:** Timezone-aware UTC `created_at` and `updated_at` via `TimestampMixin`.
- **Constraint Naming:** Deterministic `NAMING_CONVENTION` (`pk_`, `fk_`, `uq_`, `ix_`, `ck_`) for clean Alembic diffs and rollbacks.
- **Connection Pooling:** `pool_size=10`, `max_overflow=20`, `pool_timeout=30`, `pool_pre_ping=True`.

## 2. Planned Future Schema (Phase 2+)

Future phases will introduce normalized tables using these conventions:

| Domain Group | Planned Tables | Key Relationships |
| --- | --- | --- |
| **Taxonomy** | `categories`, `departments`, `states`, `qualifications` | Referenced by recruitment postings (many-to-one / many-to-many) |
| **Core Content** | `jobs`, `results`, `admit_cards`, `answer_keys` | Linked to `departments`, `categories`, `states`, `important_dates`, `official_documents`, `seo_metadata` |
| **Dates & Docs** | `important_dates`, `official_documents` | Foreign keys to parent posting; `official_documents` stores R2 object metadata |
| **Admin & RBAC** | `admin_users`, `roles`, `permissions`, `role_permissions`, `audit_logs` | `audit_logs` records actor, action, entity, and timestamp |
| **Monetization & SEO** | `advertisements`, `seo_metadata` | Bilingual meta titles, descriptions, canonical URLs |

## 3. Migration Strategy

1. Create SQLAlchemy models in `apps/api/app/models/` and import them in `apps/api/migrations/env.py`.
2. Generate revision: `alembic revision --autogenerate -m "<description>"`.
3. Review generated SQL/operations before committing.
4. Apply in CI/CD and deployment: `alembic upgrade head`.

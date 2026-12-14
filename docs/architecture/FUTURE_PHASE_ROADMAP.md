# Future Phase Roadmap

Phase 1 intentionally implements only the foundational architecture. Subsequent phases plug cleanly into the existing structure:

- **Phase 2 — Core Data Models & Admin Authentication:**
  - PostgreSQL models in `apps/api/app/models/` for `admin_users`, `roles`, `permissions`, `categories`, `departments`, `states`, `qualifications`.
  - Admin RBAC authentication with Argon2 + JWT/HttpOnly cookies + CSRF protection.
- **Phase 3 — Recruitment & Exam Modules:**
  - `jobs`, `results`, `admit_cards`, `answer_keys`, `important_dates`, `official_documents`, `audit_logs`.
  - Cloudflare R2 upload/signed-download integration for verified official PDFs.
- **Phase 4 — Public Portal & Search:**
  - Bilingual public pages (`/[locale]/jobs`, `/[locale]/results`, `/[locale]/admit-cards`, `/[locale]/answer-keys`), SEO metadata, sitemaps, and Redis caching.
- **Phase 5 — Background Jobs & Observability:**
  - Celery worker tasks for cache invalidation, sitemap regeneration, and link verification; production monitoring and E2E regression suite.

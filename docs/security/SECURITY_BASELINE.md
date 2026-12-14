# Security Baseline (Phase 1)

## 1. Environment & Secret Management
- Secrets are never committed to source control (`.env` is gitignored; `.env.example` contains placeholders only).
- `Settings.validate_production_settings()` in `apps/api/app/core/config.py` fails startup if `APP_ENV` is `production` or `staging` and:
  - `SECRET_KEY` is missing, shorter than 32 characters, or contains `dev-only`.
  - `DATABASE_URL` uses default `postgres:postgres@` credentials.
  - `CORS_ORIGINS` is empty or contains `*`.

## 2. Transport & HTTP Security Headers
- FastAPI middleware (`RequestIDAndSecurityHeadersMiddleware`) attaches:
  - `X-Request-ID` (propagated or generated UUIDv4)
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- Next.js disables `X-Powered-By` (`poweredByHeader: false`).
- Production Nginx config enforces reverse-proxy headers and blocks direct public access to PostgreSQL (`5432`) and Redis (`6379`).

## 3. Authentication & Cookie Strategy (Foundation)
- **Password Hashing:** Argon2 via `pwdlib.PasswordHash.recommended()`.
- **Tokens:** Signed JWTs via `pyjwt` with `jti`, `iat`, and `exp` claims.
- **Cookies:** `get_cookie_settings()` sets `httponly=True`, `samesite="lax"`, and `secure=True` in `staging`/`production`.
- **CSRF Strategy (Phase 2+):** Cookie-authenticated admin mutations will require double-submit or synchronizer `X-CSRF-Token` validation (already permitted in CORS `allow_headers`).

## 4. Storage & Input Safety
- All database access uses SQLAlchemy ORM / parameterized queries.
- Upload constraints (`apps/api/app/services/storage/validation.py`) restrict MIME types to PDF and safe image formats, enforce size limits, strip path traversal characters, and default R2 objects to private access with short-lived presigned URLs.
- System and health endpoints never return credentials, environment variables, or connection strings.

## 5. Dependency Scanning
- CI runs `pip-audit` for Python dependencies and `pnpm audit --audit-level=high` for Node dependencies.

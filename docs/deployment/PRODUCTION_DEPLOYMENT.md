# Production Deployment Guide

## 1. Pre-Deployment Checklist
- Set `APP_ENV=production`.
- Generate a strong `SECRET_KEY` (>= 32 random characters).
- Configure managed PostgreSQL credentials in `DATABASE_URL` (never use `postgres:postgres`).
- Configure managed Redis in `REDIS_URL`.
- Set explicit `CORS_ORIGINS` (e.g., `["https://yourdomain.com"]`); wildcards are rejected.
- Configure Cloudflare R2 credentials (`R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`).

## 2. Container Deployment (Docker Compose + Nginx)
```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```
In `docker-compose.prod.yml`:
- PostgreSQL and Redis ports are not published to the host.
- `web` and `api` are exposed only on the internal Docker network.
- `nginx` terminates HTTP on port 80 and routes `/api/` to `api:8000` and `/` to `web:3000`.
- Terminate TLS at a load balancer / Cloudflare / certbot proxy in front of Nginx.

## 3. Database Migrations
Run migrations before starting or rolling out new API containers:
```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml run --rm api alembic upgrade head
```

## 4. Health Verification
- Liveness: `GET /api/v1/health/live` -> `200 OK`
- Readiness: `GET /api/v1/health/ready` -> `200 OK` (PostgreSQL + Redis healthy)

# Production Operations Runbook

## 1. Initial Server & Admin Provisioning
1. Copy `.env.production.example` to `.env.production` on the VPS (`chmod 600 .env.production`) and populate strong secrets (`openssl rand -hex 32` for `SECRET_KEY`, least-privilege PostgreSQL credentials, and R2 keys).
2. Start core services and apply migrations:
   ```bash
   docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d postgres redis
   docker compose -f docker-compose.yml -f docker-compose.prod.yml run --rm api alembic upgrade head
   ```
3. Bootstrap the initial `SUPER_ADMIN` account (no hardcoded password):
   ```bash
   docker compose -f docker-compose.yml -f docker-compose.prod.yml run --rm \
     -e ADMIN_BOOTSTRAP_EMAIL=admin@YOUR_DOMAIN \
     -e ADMIN_BOOTSTRAP_PASSWORD='YOUR_STRONG_PASSWORD' \
     api python -m app.db.bootstrap_admin
   ```
4. Bring up all services and run `./infrastructure/scripts/smoke_test.sh https://YOUR_DOMAIN`.

## 2. Monitoring & Routine Checks
- **Health & Readiness:** Poll `/api/v1/health/live` and `/api/v1/health/ready`.
- **Logs:** `docker compose -f docker-compose.yml -f docker-compose.prod.yml logs -f api web nginx celery_worker`.
- **TLS Renewal:** Monitor Certbot cron/systemd timer and certificate expiry (< 14 days alert).
- **Disk & Backups:** Monitor `/var/backups/sarkari-portal` daily and verify backup file size > 0 and `gzip -t` success.

## 3. Release Rollback Procedure
1. Identify the previous stable GHCR image tag (`<prev_sha>`).
2. If the release included a backward-compatible migration, roll back application containers (`api`, `web`, `celery_worker`) to `<prev_sha>` and restart.
3. If a migration must be reversed, verify a fresh backup exists first, test `alembic downgrade -1` in staging, or restore from the pre-deployment backup via `restore_postgres.sh`.
4. Re-run `./infrastructure/scripts/smoke_test.sh https://YOUR_DOMAIN`.

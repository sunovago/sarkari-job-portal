# Disaster Recovery Runbook

## 1. Backup Strategy, RPO & RTO
- **Backup Frequency:** Daily automated `pg_dump -Fc` compressed backups via `infrastructure/scripts/backup_postgres.sh` (plus mandatory pre-migration backup before every deployment).
- **Retention:** 14 days local (`RETENTION_DAYS=14`) with off-server replication recommended (e.g. encrypted copy to private object storage bucket).
- **Target RPO / RTO:** Actual RPO/RTO depend on the configured cron frequency (24h for daily backups, or < 1h if hourly WAL/snapshots are added on the VPS) and database size; verify exact restore duration on staging before publishing SLA numbers.

## 2. Database Recovery Procedure
1. Validate backup archive integrity: `gzip -t /var/backups/sarkari-portal/<file>.dump.gz`.
2. Stop mutating application traffic (`api`, `celery_worker`) to prevent split-brain writes.
3. Restore into a verification database first using `./infrastructure/scripts/restore_postgres.sh <file>.dump.gz sarkari_portal_verify` and inspect row counts (`jobs`, `results`, `admin_users`, `audit_logs`).
4. Restore into the primary database and run `alembic current` to confirm schema version alignment.
5. Restart `api`, `celery_worker`, `web`, and run `./infrastructure/scripts/smoke_test.sh`.

## 3. Object Storage (Cloudflare R2) Recovery
- Enable Cloudflare R2 object versioning or periodic bucket sync to a secondary bucket so deleted/overwritten PDFs and logos can be recovered independently of PostgreSQL `media_metadata`.

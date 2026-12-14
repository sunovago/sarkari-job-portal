#!/usr/bin/env bash
set -euo pipefail

# Automated PostgreSQL backup with strict permissions and retention pruning.
BACKUP_DIR="${BACKUP_DIR:-/var/backups/sarkari-portal}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
CONTAINER_NAME="${POSTGRES_CONTAINER:-sarkari-postgres}"
DB_NAME="${POSTGRES_DB:-sarkari_portal}"
DB_USER="${POSTGRES_USER:-postgres}"
TIMESTAMP="$(date -u +%Y%m%d_%H%M%S)"
OUT_FILE="${BACKUP_DIR}/pg_${DB_NAME}_${TIMESTAMP}.dump.gz"

mkdir -p "${BACKUP_DIR}"
chmod 700 "${BACKUP_DIR}"

docker exec "${CONTAINER_NAME}" pg_dump -U "${DB_USER}" -Fc "${DB_NAME}" | gzip > "${OUT_FILE}"
chmod 600 "${OUT_FILE}"

# Verify backup archive integrity
gzip -t "${OUT_FILE}"
echo "Backup verified: ${OUT_FILE}"

# Prune backups older than retention window
find "${BACKUP_DIR}" -name "pg_${DB_NAME}_*.dump.gz" -type f -mtime +"${RETENTION_DAYS}" -delete

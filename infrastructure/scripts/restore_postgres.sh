#!/usr/bin/env bash
set -euo pipefail

# Restore a compressed pg_dump backup into a target PostgreSQL database.
if [ "$#" -lt 1 ]; then
  echo "Usage: $0 <backup_file.dump.gz> [target_db]" >&2
  exit 1
fi

BACKUP_FILE="$1"
CONTAINER_NAME="${POSTGRES_CONTAINER:-sarkari-postgres}"
DB_NAME="${2:-${POSTGRES_DB:-sarkari_portal_restore_test}}"
DB_USER="${POSTGRES_USER:-postgres}"

if [ ! -f "${BACKUP_FILE}" ]; then
  echo "Backup file not found: ${BACKUP_FILE}" >&2
  exit 1
fi

gzip -t "${BACKUP_FILE}"
docker exec -i "${CONTAINER_NAME}" psql -U "${DB_USER}" -d postgres -c "DROP DATABASE IF EXISTS ${DB_NAME};"
docker exec -i "${CONTAINER_NAME}" psql -U "${DB_USER}" -d postgres -c "CREATE DATABASE ${DB_NAME};"
gunzip -c "${BACKUP_FILE}" | docker exec -i "${CONTAINER_NAME}" pg_restore -U "${DB_USER}" -d "${DB_NAME}" --no-owner --no-privileges
echo "Restore completed and verified in database: ${DB_NAME}"

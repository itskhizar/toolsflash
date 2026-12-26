#!/usr/bin/env bash
# Daily PostgreSQL Backup Script with 30-day retention & off-server upload (Cloudflare R2 / S3 via rclone).
#
# Install crontab entry (runs daily at 03:15 UTC):
#   15 3 * * * /var/www/toolsflash/deploy/scripts/backup.sh >> /var/log/toolsflash-backup.log 2>&1
#
# Configure optional off-server sync by setting RCLONE_REMOTE (e.g. "r2:toolsflash-backups")
# and PGPASSFILE (~/.pgpass with chmod 600).
set -euo pipefail

DB_HOST="${DB_HOST:-127.0.0.1}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${DB_NAME:-toolsflash_cms}"
DB_USER="${DB_USER:-toolsflash}"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/toolsflash}"
RETENTION_DAYS="${RETENTION_DAYS:-30}"
RCLONE_REMOTE="${RCLONE_REMOTE:-}"

TIMESTAMP="$(date -u +%Y-%m-%d_%H%M%SZ)"
FILENAME="${DB_NAME}_${TIMESTAMP}.sql.gz"
TARGET_PATH="${BACKUP_DIR}/${FILENAME}"

mkdir -p "${BACKUP_DIR}"
chmod 700 "${BACKUP_DIR}"

echo "[$(date -u +%FT%TZ)] Starting pg_dump for ${DB_NAME}..."
pg_dump \
  --host="${DB_HOST}" \
  --port="${DB_PORT}" \
  --username="${DB_USER}" \
  --no-owner \
  --no-privileges \
  "${DB_NAME}" | gzip -9 > "${TARGET_PATH}"

# Verify archive integrity before pruning old backups
gzip -t "${TARGET_PATH}"
SIZE_KB="$(du -k "${TARGET_PATH}" | awk '{print $1}')"
echo "[$(date -u +%FT%TZ)] Created verified backup ${TARGET_PATH} (${SIZE_KB} KB)."

# Push off-server to Cloudflare R2 / Backblaze B2 / S3 if rclone remote is configured
if [[ -n "${RCLONE_REMOTE}" ]] && command -v rclone >/dev/null 2>&1; then
  echo "[$(date -u +%FT%TZ)] Uploading to ${RCLONE_REMOTE}..."
  rclone copy "${TARGET_PATH}" "${RCLONE_REMOTE}/postgres/"
  rclone delete --min-age "${RETENTION_DAYS}d" "${RCLONE_REMOTE}/postgres/"
  echo "[$(date -u +%FT%TZ)] Off-server upload and remote 30-day retention complete."
else
  echo "[$(date -u +%FT%TZ)] Skipping off-server sync (set RCLONE_REMOTE and install rclone to enable)."
fi

# Prune local backups older than 30 days
find "${BACKUP_DIR}" -type f -name "${DB_NAME}_*.sql.gz" -mtime +"${RETENTION_DAYS}" -delete
echo "[$(date -u +%FT%TZ)] Backup finished cleanly."

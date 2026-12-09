#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="/home/ali/wiencraft-backups/daily"
UPLOADS_DIR="/home/ali/wiencraft-data/uploads"
TS="$(date +%Y%m%d-%H%M%S)"
DB_DUMP="${BACKUP_DIR}/wiencraft-db-${TS}.dump"
UPLOADS_TAR="${BACKUP_DIR}/wiencraft-uploads-${TS}.tar.gz"

mkdir -p "$BACKUP_DIR" "$UPLOADS_DIR"

echo "[$(date -Is)] Starting WienCraft backup..."

docker exec shared-postgres pg_dump -U projects -Fc wiencraft_db > "${DB_DUMP}.tmp"
if [ ! -s "${DB_DUMP}.tmp" ]; then
  rm -f "${DB_DUMP}.tmp"
  echo "[$(date -Is)] ERROR: pg_dump produced empty file" >&2
  exit 1
fi
mv "${DB_DUMP}.tmp" "$DB_DUMP"

tar -czf "${UPLOADS_TAR}.tmp" -C "$(dirname "$UPLOADS_DIR")" "$(basename "$UPLOADS_DIR")"
if [ ! -s "${UPLOADS_TAR}.tmp" ]; then
  rm -f "${UPLOADS_TAR}.tmp"
  echo "[$(date -Is)] ERROR: uploads tar produced empty file" >&2
  exit 1
fi
mv "${UPLOADS_TAR}.tmp" "$UPLOADS_TAR"

find "$BACKUP_DIR" -maxdepth 1 -type f \
  \( -name "wiencraft-db-*.dump" -o -name "wiencraft-uploads-*.tar.gz" \) \
  -mtime +14 -delete

echo "[$(date -Is)] Backup completed: $(basename "$DB_DUMP"), $(basename "$UPLOADS_TAR")"

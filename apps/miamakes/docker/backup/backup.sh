#!/bin/sh
set -eu

: "${PGHOST:?}"
: "${PGUSER:?}"
: "${PGDATABASE:?}"
: "${S3_ENDPOINT:?}"
: "${S3_BUCKET:?}"
: "${MINIO_ROOT_USER:?}"
: "${MINIO_ROOT_PASSWORD:?}"
: "${BACKUP_RETENTION_DAYS:?}"
: "${BACKUP_INTERVAL_SECONDS:?}"

mkdir -p /backups/media

echo "Waiting for MinIO..."
until mc alias set media "$S3_ENDPOINT" "$MINIO_ROOT_USER" "$MINIO_ROOT_PASSWORD"; do
  sleep 5
done

while true; do
  stamp=$(date -u +%Y%m%d-%H%M%S)

  echo "pg_dump miamakes-${stamp}.dump"
  pg_dump -Fc -f "/backups/miamakes-${stamp}.dump"

  echo "mc mirror ${S3_BUCKET} -> /backups/media"
  mc mirror --overwrite "media/${S3_BUCKET}" /backups/media

  find /backups -type f -name 'miamakes-*.dump' \
    -mtime +"${BACKUP_RETENTION_DAYS}" -delete

  sleep "${BACKUP_INTERVAL_SECONDS}"
done

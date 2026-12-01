#!/bin/bash
# Merge operator-provisioned WebStore secrets into the stack .env.
#
# Apply writes non-secret values (PG_HOST / PG_PORT / PG_USER / PG_DB and the
# S3_* endpoint, region, and bucket) into .env. This script adds the secret
# values from an operator-managed file on the droplet.
#
#   sudo install -d -m 0750 /etc/webstore
#   sudo install -m 0600 secrets.env /etc/webstore/secrets.env
#   sudo WORKDIR=/opt/webstore bash /opt/webstore/scripts/bootstrap.sh
#
# Environment overrides:
#   WEBSTORE_SECRETS_FILE  source file (default /etc/webstore/secrets.env)
#   WEBSTORE_SECRETS_WAIT  seconds to wait for the file (default 300)
#   SECRETS_ENV_FILE       destination env file (default $WORKDIR/.env)
set -euo pipefail

WORKDIR="${WORKDIR:-/opt/webstore}"
SECRETS_FILE="${WEBSTORE_SECRETS_FILE:-/etc/webstore/secrets.env}"
ENV_FILE="${SECRETS_ENV_FILE:-$WORKDIR/.env}"
WAIT_SECONDS="${WEBSTORE_SECRETS_WAIT:-300}"

log() { echo "[fetch-secrets] $*" >&2; }

REQUIRED_KEYS=(PG_PASS S3_ACCESS_KEY S3_SECRET_KEY)

deadline=$((SECONDS + WAIT_SECONDS))
while [ ! -s "$SECRETS_FILE" ]; do
  if [ "$SECONDS" -ge "$deadline" ]; then
    log "secrets file missing or empty: $SECRETS_FILE"
    log "provision it, then rerun: sudo WORKDIR=$WORKDIR bash $WORKDIR/scripts/bootstrap.sh"
    exit 1
  fi
  log "waiting for $SECRETS_FILE ..."
  sleep 5
done

normalized="$(mktemp)"
merged="$(mktemp)"
trap 'rm -f "$normalized" "$merged"' EXIT
tr -d '\r' < "$SECRETS_FILE" > "$normalized"

missing=()
for key in "${REQUIRED_KEYS[@]}"; do
  if ! grep -Eq "^[[:space:]]*${key}=" "$normalized" ||
    grep -Eq "^[[:space:]]*${key}=[[:space:]]*(\"\"|'')?[[:space:]]*$"
  then
    missing+=("$key")
  fi
done
if [ "${#missing[@]}" -gt 0 ]; then
  log "missing required keys in $SECRETS_FILE: ${missing[*]}"
  log "see stack/secrets.env.example for the expected shape"
  exit 1
fi

mkdir -p "$(dirname "$ENV_FILE")"
[ -f "$ENV_FILE" ] || : > "$ENV_FILE"
chmod 0600 "$ENV_FILE"

# Replace matching KEY= lines in place, append new keys once. Values are
# copied verbatim and never logged.
awk -v secrets="$normalized" '
  BEGIN {
    while ((getline line < secrets) > 0) {
      if (line ~ /^[[:space:]]*#/ || index(line, "=") == 0) continue
      key = substr(line, 1, index(line, "=") - 1)
      gsub(/^[[:space:]]+|[[:space:]]+$/, "", key)
      if (key !~ /^[A-Za-z_][A-Za-z0-9_]*$/) continue
      secret[key] = substr(line, index(line, "=") + 1)
    }
    close(secrets)
  }
  {
    key = $0
    sub(/=.*/, "", key)
    gsub(/^[[:space:]]+|[[:space:]]+$/, "", key)
    if (key in secret) {
      if (!done[key]) { print key "=" secret[key]; done[key] = 1 }
      next
    }
    print
  }
  END {
    for (key in secret) if (!done[key]) print key "=" secret[key]
  }
' "$ENV_FILE" > "$merged"

cat "$merged" > "$ENV_FILE"
chmod 0600 "$ENV_FILE"
log "merged secrets from $SECRETS_FILE into $ENV_FILE"

#!/bin/bash
# Merge operator-provisioned KiwiPress secrets into the stack .env.
#
# Apply no longer writes secret values into cloud-init/user_data. Provision
# them out-of-band, then rerun bootstrap if the droplet is already up:
#
#   sudo install -d -m 0750 /etc/kiwipress
#   sudo install -m 0600 secrets.env /etc/kiwipress/secrets.env
#   sudo WORKDIR=/opt/kiwipress bash /opt/kiwipress/scripts/bootstrap.sh
#
# Environment overrides:
#   KIWIPRESS_SECRETS_FILE  source file (default /etc/kiwipress/secrets.env)
#   KIWIPRESS_SECRETS_WAIT  seconds to wait for the file (default 300)
#   SECRETS_ENV_FILE        destination env file (default $WORKDIR/.env)
set -euo pipefail

WORKDIR="${WORKDIR:-/opt/kiwipress}"
SECRETS_FILE="${KIWIPRESS_SECRETS_FILE:-/etc/kiwipress/secrets.env}"
ENV_FILE="${SECRETS_ENV_FILE:-$WORKDIR/.env}"
WAIT_SECONDS="${KIWIPRESS_SECRETS_WAIT:-300}"

log() { echo "[fetch-secrets] $*" >&2; }

# Required secret keys for the managed pack. The managed connection overlay
# supplies only non-secret host/port/user/database fields, so passwords must
# come from the operator-provisioned secrets file. S3_ACCESS_KEY/S3_SECRET_KEY
# are optional and derived from the MinIO root credentials when omitted.
REQUIRED_KEYS=(
  WP_ADMIN_PASSWORD
  WORDPRESS_DB_PASSWORD
  PG_PASS
  MINIO_ROOT_PASSWORD
)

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

# Normalize CRLF and ignore comments/blank lines.
normalized="$(mktemp)"
merged="$(mktemp)"
trap 'rm -f "$normalized" "$merged"' EXIT
tr -d '\r' < "$SECRETS_FILE" > "$normalized"

# Read a value without sourcing the file. Strips one layer of matching quotes.
env_value() {
  local file="$1" key="$2" line value first last
  line="$(grep -E "^[[:space:]]*${key}=" "$file" | tail -n 1 || true)"
  [ -n "$line" ] || return 0
  value="${line#*=}"
  value="${value#"${value%%[![:space:]]*}"}"
  value="${value%"${value##*[![:space:]]}"}"
  if [ "${#value}" -ge 2 ]; then
    first="${value:0:1}"
    last="${value: -1}"
    if { [ "$first" = '"' ] && [ "$last" = '"' ]; } || { [ "$first" = "'" ] && [ "$last" = "'" ]; }; then
      value="${value:1:${#value}-2}"
    fi
  fi
  printf '%s' "$value"
}

# Quote an env value for .env when it contains whitespace, a comment marker, or
# a double quote.
env_line() {
  local key="$1" value="$2"
  if printf '%s' "$value" | grep -q '[[:space:]"#]'; then
    value="$(printf '%s' "$value" | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g')"
    printf '%s="%s"\n' "$key" "$value"
  else
    printf '%s=%s\n' "$key" "$value"
  fi
}

# The optional back app reaches MinIO with S3_ACCESS_KEY/S3_SECRET_KEY. Derive
# them from the MinIO root credentials when omitted, and warn on a mismatch so
# the default stack works without a second MinIO user.
minio_user="$(env_value "$normalized" MINIO_ROOT_USER)"
if [ -z "$minio_user" ]; then
  minio_user="$(env_value "$ENV_FILE" MINIO_ROOT_USER)"
fi
minio_pass="$(env_value "$normalized" MINIO_ROOT_PASSWORD)"
s3_access="$(env_value "$normalized" S3_ACCESS_KEY)"
s3_secret="$(env_value "$normalized" S3_SECRET_KEY)"

if [ -z "$s3_access" ]; then
  env_line S3_ACCESS_KEY "${minio_user:-kiwipress}" >> "$normalized"
elif [ -n "$minio_user" ] && [ "$s3_access" != "$minio_user" ]; then
  log "warning: S3_ACCESS_KEY differs from MINIO_ROOT_USER; the back app only authenticates if a matching MinIO user exists"
fi
if [ -z "$s3_secret" ]; then
  if [ -z "$minio_pass" ]; then
    log "MINIO_ROOT_PASSWORD is missing; cannot derive S3_SECRET_KEY"
    exit 1
  fi
  env_line S3_SECRET_KEY "$minio_pass" >> "$normalized"
elif [ -n "$minio_pass" ] && [ "$s3_secret" != "$minio_pass" ]; then
  log "warning: S3_SECRET_KEY differs from MINIO_ROOT_PASSWORD; the back app only authenticates if a matching MinIO user exists"
fi

missing=()
for key in "${REQUIRED_KEYS[@]}"; do
  if ! grep -Eq "^[[:space:]]*${key}=" "$normalized" ||
    grep -Eq "^[[:space:]]*${key}=[[:space:]]*(\"\"|'')?[[:space:]]*$" "$normalized"; then
    missing+=("$key")
  fi
done
if [ "${#missing[@]}" -gt 0 ]; then
  log "missing required keys in $SECRETS_FILE: ${missing[*]}"
  log "see secrets.env.example for the expected shape"
  exit 1
fi

mkdir -p "$(dirname "$ENV_FILE")"
[ -f "$ENV_FILE" ] || : > "$ENV_FILE"
chmod 0600 "$ENV_FILE"

# Merge: replace matching KEY= lines in place, append new keys once. Values
# are copied verbatim and never logged.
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

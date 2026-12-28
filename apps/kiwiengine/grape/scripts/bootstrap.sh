#!/bin/bash
#
# KiwiEngine stack bootstrap. Runs once, from cloud-init, as root, after grape
# has written /opt/kiwiengine (compose file, `.env`, Traefik config, scripts).
#
# Order matters: every check that can fail without side effects runs first, so a
# doomed deploy stops before Docker is installed or a container is created.
#
#   1. preflight   — the workdir has every file this script needs
#   2. env         — `.env` is complete and has no leftover REPLACE_ values
#   3. registry    — a private registry's credentials are present and real
#   4. docker      — install (idempotent), then `docker login` when required
#   5. render      — Traefik templates, from `.env`
#   6. config      — `docker compose config` validates the rendered stack
#   7. up          — pull, then `up -d`
#   8. health      — the container's own /api/health, then the proxy
#
# Any failure after stage 7 prints the containers' logs, brings the stack down
# (the ACME volume is kept) and exits non-zero, so nothing is left half-started.
# This is the create path, not a converge loop: a failed bootstrap leaves a
# droplet that needs `grape destroy`.
set -Eeuo pipefail
# Credentials are loaded from `.env` below. An inherited xtrace (SHELLOPTS is
# exported, so cloud-init can hand one down) would echo every assignment, so
# trace output is forced off before any file is sourced. Nothing here re-enables
# it: no `set -x` may be introduced in this script.
set +x

WORKDIR="${WORKDIR:-/opt/kiwiengine}"
ENV_FILE="${ENV_FILE:-$WORKDIR/.env}"
HEALTH_URL="${HEALTH_URL:-http://127.0.0.1/api/health}"
HEALTH_WAIT="${HEALTH_WAIT:-180}"
DEPLOYED=0
export DEBIAN_FRONTEND=noninteractive

log() { echo "bootstrap: $*"; }

dump_state() {
  echo "bootstrap: --- docker compose ps ---" >&2
  (cd "$WORKDIR" && docker compose ps) >&2 || true
  echo "bootstrap: --- docker compose logs (last 80 lines) ---" >&2
  (cd "$WORKDIR" && docker compose logs --no-color --tail 80) >&2 || true
}

teardown() {
  [ "$DEPLOYED" -eq 1 ] || return 0
  dump_state
  echo "bootstrap: bringing the stack down so no half-started service is left behind" >&2
  (cd "$WORKDIR" && docker compose down --remove-orphans) >&2 || true
}

fail() {
  echo "bootstrap: FAILED: $*" >&2
  teardown
  exit 1
}

on_error() {
  local status=$?
  trap - ERR
  echo "bootstrap: FAILED: line $1 exited $status" >&2
  teardown
  exit "$status"
}
trap 'on_error $LINENO' ERR

# ---------------------------------------------------------------- 1. preflight
[ -d "$WORKDIR" ] || fail "workdir $WORKDIR does not exist; cloud-init did not write the stack"

required=(
  "$WORKDIR/docker-compose.yml"
  "$ENV_FILE"
  "$WORKDIR/traefik/traefik.yml.tmpl"
  "$WORKDIR/traefik/dynamic/routes.yml.tmpl"
  "$WORKDIR/scripts/install-docker.sh"
  "$WORKDIR/scripts/render-templates.sh"
)
for path in "${required[@]}"; do
  [ -f "$path" ] || fail "missing $path"
done
log "preflight: $WORKDIR has the expected files"

# ------------------------------------------------------------------- 2. env
# shellcheck disable=SC1090
set -a
. "$ENV_FILE"
set +a

for key in REGISTRY_IMAGE ACME_EMAIL CANONICAL_ORIGIN DOCS_HOST; do
  value="${!key:-}"
  [ -n "$value" ] || fail "$ENV_FILE does not set $key"
  case "$value" in
    REPLACE_* | *REPLACE_WITH*)
      fail "$ENV_FILE still holds the placeholder $key=$value; edit apps/kiwiengine/grape/stack/.env and re-apply"
      ;;
  esac
done
log "env: REGISTRY_IMAGE=$REGISTRY_IMAGE (ACME_EMAIL is set)"

# -------------------------------------------------------------- 3. registry
# The image is in a private registry, so the droplet needs its own `docker
# login` before it can pull. Validate the credentials here, where a failure
# still costs nothing; the login itself runs in stage 4, once Docker exists.
#
# Only the registry host is inspected: the first path segment of
# REGISTRY_IMAGE is a host when the reference has a slash before the
# repository. A host this script does not know to be private (Docker Hub,
# ghcr.io, a local name) is left alone, so it keeps working with no
# credentials at all.
REGISTRY_HOST=""
case "$REGISTRY_IMAGE" in
  */*) REGISTRY_HOST="${REGISTRY_IMAGE%%/*}" ;;
esac

# A private-registry credential must be set and must not still be a template
# placeholder. The value is never printed: a failing message names the key, not
# what it holds, so no error path can leak a password into a log.
require_registry_credential() {
  local key="$1"
  local value="${!key:-}"
  [ -n "$value" ] || fail "$ENV_FILE does not set $key, but REGISTRY_IMAGE=$REGISTRY_IMAGE lives in the private registry $REGISTRY_HOST. Add REGISTRY_USERNAME and REGISTRY_PASSWORD to apps/kiwiengine/grape/stack/.env (the registry-scoped docker credentials returned when the DigitalOcean registry was created) and re-apply"
  case "$value" in
    REPLACE_* | *REPLACE_WITH*)
      fail "$ENV_FILE still holds the placeholder for $key, but REGISTRY_IMAGE=$REGISTRY_IMAGE lives in the private registry $REGISTRY_HOST. Set REGISTRY_USERNAME and REGISTRY_PASSWORD in apps/kiwiengine/grape/stack/.env and re-apply"
      ;;
  esac
}

case "$REGISTRY_HOST" in
  "")
    log "registry: $REGISTRY_IMAGE names no registry host (Docker Hub shorthand); no login attempted"
    ;;
  registry.digitalocean.com)
    require_registry_credential REGISTRY_USERNAME
    require_registry_credential REGISTRY_PASSWORD
    log "registry: $REGISTRY_HOST is private; credentials are set, login follows once Docker is installed"
    ;;
  *)
    log "registry: $REGISTRY_HOST is not a host this script knows to be private; no login attempted"
    ;;
esac

# ---------------------------------------------------------------- 4. docker
bash "$WORKDIR/scripts/install-docker.sh" || fail "Docker install failed"

# Login only for a registry known to require it. `--password-stdin` keeps the
# secret out of argv (visible in `ps`) and out of shell history; the pipe is the
# only place the value travels.
if [ "$REGISTRY_HOST" = "registry.digitalocean.com" ]; then
  log "registry: docker login $REGISTRY_HOST as $REGISTRY_USERNAME"
  printf '%s' "$REGISTRY_PASSWORD" \
    | docker login "$REGISTRY_HOST" --username "$REGISTRY_USERNAME" --password-stdin \
    || fail "docker login to $REGISTRY_HOST failed; check REGISTRY_USERNAME and REGISTRY_PASSWORD in apps/kiwiengine/grape/stack/.env"
  log "registry: logged in to $REGISTRY_HOST"
fi

# ---------------------------------------------------------------- 5. render
WORKDIR="$WORKDIR" ENV_FILE="$ENV_FILE" bash "$WORKDIR/scripts/render-templates.sh" \
  || fail "Traefik template render failed"

[ -s "$WORKDIR/traefik/traefik.yml" ] || fail "render produced no traefik/traefik.yml"

# ---------------------------------------------------------------- 6. config
cd "$WORKDIR"
docker compose config --quiet || fail "docker compose config rejected the rendered stack"
log "config: compose file and .env agree"

# ------------------------------------------------------------------- 7. up
# No `|| true` on pull: an image that cannot be fetched means the deploy cannot
# succeed. Stage 3 already proved the credentials exist and stage 4 logged in,
# so a pull that fails here is a real registry or tag problem, not a missing
# login.
docker compose pull
docker compose up -d --remove-orphans
DEPLOYED=1

# ---------------------------------------------------------------- 8. health
app_healthy() {
  docker compose exec -T site node -e \
    "fetch('http://127.0.0.1:3011/api/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))" \
    >/dev/null 2>&1
}

proxy_healthy() {
  [ -z "$HEALTH_URL" ] && return 0
  curl -fsS -o /dev/null "$HEALTH_URL"
}

deadline=$((SECONDS + HEALTH_WAIT))
until app_healthy && proxy_healthy; do
  [ "$SECONDS" -lt "$deadline" ] || fail "health wait timed out after ${HEALTH_WAIT}s ($HEALTH_URL)"
  sleep 3
done

trap - ERR
docker compose ps
log "stack healthy: $HEALTH_URL"

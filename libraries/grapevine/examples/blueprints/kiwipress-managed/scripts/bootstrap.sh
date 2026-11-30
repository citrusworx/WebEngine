#!/bin/bash
set -euo pipefail
WORKDIR="${WORKDIR:-/opt/kiwipress}"
HEALTH_URL="${HEALTH_URL:-http://127.0.0.1/}"
HEALTH_WAIT="${HEALTH_WAIT:-180}"
export DEBIAN_FRONTEND=noninteractive

if [ -f "$WORKDIR/scripts/install-docker.sh" ]; then
  bash "$WORKDIR/scripts/install-docker.sh"
elif ! command -v docker >/dev/null 2>&1; then
  curl -fsSL https://get.docker.com | sh
  systemctl enable --now docker || true
fi

if [ -f "$WORKDIR/scripts/render-templates.sh" ]; then
  WORKDIR="$WORKDIR" bash "$WORKDIR/scripts/render-templates.sh"
fi

# Secrets are operator-provisioned, never part of user_data. Rerun this
# bootstrap after installing /etc/kiwipress/secrets.env on an existing droplet.
if [ -f "$WORKDIR/scripts/fetch-secrets.sh" ]; then
  WORKDIR="$WORKDIR" bash "$WORKDIR/scripts/fetch-secrets.sh"
fi

cd "$WORKDIR"
docker compose pull || true
docker compose up -d

# Wait for WordPress, not just Traefik's HTTP redirect. --resolve sends the
# request to local Traefik with the real Host/SNI, and -k avoids depending on
# ACME having finished.
WP_HOST=""
if [ -f "$WORKDIR/.env" ]; then
  WP_HOST="$(grep -E '^WP_HOST=' "$WORKDIR/.env" | tail -n 1 | cut -d= -f2- | tr -d '\r')"
fi

if [ -n "$HEALTH_URL" ]; then
  end=$((SECONDS + HEALTH_WAIT))
  while :; do
    if [ -n "$WP_HOST" ]; then
      curl -kfsS --resolve "$WP_HOST:443:127.0.0.1" "https://$WP_HOST/" >/dev/null 2>&1 && break
    else
      curl -fsS "$HEALTH_URL" >/dev/null 2>&1 && break
    fi
    if [ "$SECONDS" -ge "$end" ]; then
      echo "health wait timed out: ${WP_HOST:-$HEALTH_URL}" >&2
      docker compose ps || true
      exit 1
    fi
    sleep 5
  done
  echo "stack healthy: ${WP_HOST:-$HEALTH_URL}"
fi

# The one-shot installer runs after the web container. Wait for it so a
# successful bootstrap means WordPress is installed, not just the installer.
WP_BOOTSTRAP_ID="$(docker compose ps -aq wp-bootstrap 2>/dev/null || true)"
if [ -n "$WP_BOOTSTRAP_ID" ]; then
  end=$((SECONDS + HEALTH_WAIT))
  while :; do
    status="$(docker inspect -f '{{.State.Status}}' "$WP_BOOTSTRAP_ID" 2>/dev/null || echo missing)"
    [ "$status" = "exited" ] && break
    if [ "$SECONDS" -ge "$end" ]; then
      echo "wp-bootstrap did not finish" >&2
      docker compose ps -a || true
      exit 1
    fi
    sleep 5
  done
  code="$(docker inspect -f '{{.State.ExitCode}}' "$WP_BOOTSTRAP_ID" 2>/dev/null || echo 1)"
  if [ "$code" != "0" ]; then
    echo "wp-bootstrap failed with exit code $code" >&2
    docker logs kp-wp-bootstrap --tail 50 || true
    exit 1
  fi
  echo "wordpress installer completed"
fi

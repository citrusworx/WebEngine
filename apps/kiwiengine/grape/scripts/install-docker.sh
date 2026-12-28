#!/bin/bash
#
# Install Docker Engine + the Compose plugin on a fresh Ubuntu 24.04 droplet.
#
# Called by scripts/bootstrap.sh. Idempotent: a host that already has both exits
# 0 without touching apt. Anything that fails here fails the whole bootstrap, so
# the script never reports success on a half-installed daemon.
set -Eeuo pipefail
export DEBIAN_FRONTEND=noninteractive

if command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1; then
  echo "install-docker: Docker and the Compose plugin are already present"
  exit 0
fi

if [ ! -f /etc/os-release ]; then
  echo "install-docker: /etc/os-release is missing; this is not a supported host" >&2
  exit 1
fi

# shellcheck disable=SC1091
. /etc/os-release
echo "install-docker: installing on ${PRETTY_NAME:-unknown}"

apt-get update -y
apt-get install -y --no-install-recommends ca-certificates curl

# Docker's convenience script adds the apt repository and the engine.
curl -fsSL https://get.docker.com -o /tmp/get-docker.sh
sh /tmp/get-docker.sh

systemctl enable --now docker

if ! docker compose version >/dev/null 2>&1; then
  apt-get install -y --no-install-recommends docker-compose-v2
fi

docker --version
docker compose version

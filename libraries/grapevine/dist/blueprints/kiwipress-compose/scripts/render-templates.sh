#!/bin/bash
# Render Traefik route templates from /opt/kiwipress/.env.
# Parse KEY=VALUE pairs instead of sourcing the file: .env may contain
# operator-provided secrets after fetch-secrets.sh, and those must never be
# evaluated as shell code.
set -euo pipefail
WORKDIR="${WORKDIR:-/opt/kiwipress}"
ENV_FILE="${ENV_FILE:-$WORKDIR/.env}"

if [ ! -f "$ENV_FILE" ]; then
  echo "No env file at $ENV_FILE; skipping template render"
  exit 0
fi

render() {
  local src="$1"
  local dest="$2"
  python3 - "$ENV_FILE" "$src" "$dest" <<'PY'
import pathlib, re, sys

env_path, src, dest = sys.argv[1:4]
values = {}
for raw in pathlib.Path(env_path).read_text().splitlines():
    line = raw.strip()
    if not line or line.startswith("#") or "=" not in line:
        continue
    key, value = line.split("=", 1)
    key = key.strip()
    value = value.strip()
    if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
        value = value[1:-1]
    values[key] = value

text = pathlib.Path(src).read_text()
pattern = re.compile(r"\$\{([A-Za-z_][A-Za-z0-9_]*)\}")
text = pattern.sub(lambda m: values.get(m.group(1), m.group(0)), text)
pathlib.Path(dest).write_text(text)
PY
}

for tmpl in "$WORKDIR"/traefik/dynamic/*.tmpl; do
  [ -f "$tmpl" ] || continue
  render "$tmpl" "${tmpl%.tmpl}"
done

#!/bin/bash
#
# Render Traefik templates from the stack `.env` before Compose starts.
#
# Traefik cannot interpolate the environment into its *static* configuration
# file (Go templating is dynamic-configuration only), so any value the static or
# dynamic file needs from `.env` is substituted here, once, on the droplet.
#
# A placeholder with no matching `.env` key is a hard error. Leaving a literal
# `${SOME_KEY}` in a Traefik rule would produce a router that matches that string
# as a host, which fails later and less clearly.
set -Eeuo pipefail

WORKDIR="${WORKDIR:-/opt/kiwiengine}"
ENV_FILE="${ENV_FILE:-$WORKDIR/.env}"

if [ ! -f "$ENV_FILE" ]; then
  echo "render-templates: no env file at $ENV_FILE" >&2
  exit 1
fi

# Load KEY=value pairs without executing comments as shell.
set -a
# shellcheck disable=SC1090
. "$ENV_FILE"
set +a

render() {
  local src="$1"
  local dest="$2"
  python3 - "$src" "$dest" <<'PY'
import os, pathlib, re, sys

src, dest = sys.argv[1], sys.argv[2]
text = pathlib.Path(src).read_text(encoding="utf-8")
pattern = re.compile(r"\$\{([A-Za-z_][A-Za-z0-9_]*)\}")
missing = sorted({m.group(1) for m in pattern.finditer(text) if m.group(1) not in os.environ})

if missing:
    sys.stderr.write(f"render-templates: {src} references unset env keys: {', '.join(missing)}\n")
    sys.exit(1)

rendered = pattern.sub(lambda m: os.environ[m.group(1)], text)
pathlib.Path(dest).write_text(rendered, encoding="utf-8")
print(f"render-templates: {src} -> {dest}")
PY
}

rendered=0
while IFS= read -r tmpl; do
  render "$tmpl" "${tmpl%.tmpl}"
  rendered=$((rendered + 1))
done < <(find "$WORKDIR/traefik" -type f -name '*.tmpl' | sort)

if [ "$rendered" -eq 0 ]; then
  echo "render-templates: no templates under $WORKDIR/traefik" >&2
  exit 1
fi

# The dynamic file provider watches this directory; an empty file would be
# replaced by a valid, empty document, so verify the expected output exists.
if [ ! -s "$WORKDIR/traefik/dynamic/routes.yml" ]; then
  echo "render-templates: $WORKDIR/traefik/dynamic/routes.yml was not produced" >&2
  exit 1
fi

#!/bin/bash
#
# Write a localized copy of grape.config.yaml for `plan` and `apply`.
#
# The tracked config keeps the literal REPLACE_WITH_YOUR_IP firewall source: a
# real public address must never be committed. DigitalOcean needs the actual
# CIDR, so this script copies the tracked document to `grape.config.local.yaml`
# (git-ignored) with that one token substituted.
#
#   ./scripts/localize.sh 203.0.113.10             # 203.0.113.10/32 in the copy
#   grape plan  -c ./grape.config.local.yaml
#   grape apply -c ./grape.config.local.yaml
#
# The tracked file is never modified. Nothing is written if the argument is not a
# plain dotted-quad IPv4 or if the token is not present to replace.
set -Eeuo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
SOURCE="$SCRIPT_DIR/../grape.config.yaml"
DEST="$SCRIPT_DIR/../grape.config.local.yaml"
PLACEHOLDER="REPLACE_WITH_YOUR_IP"

die() {
  echo "localize: $*" >&2
  exit 1
}

usage() {
  echo "usage: $(basename -- "$0") <ipv4-address>" >&2
  echo "  writes grape.config.local.yaml with ${PLACEHOLDER} replaced" >&2
}

[ "$#" -eq 1 ] || { usage; exit 2; }
case "$1" in
  -h | --help)
    usage
    exit 0
    ;;
esac

ip="$1"

# Dotted quad only: four octets, each 0-255, decimals with no leading zero. A
# leading zero is rejected because some parsers read 010 as octal, so
# 203.0.113.010 would silently mean a different address on different hosts.
octet='(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])'
ipv4="^${octet}\.${octet}\.${octet}\.${octet}\$"
case "$ip" in
  *[!0-9.]* | .* | *. | *..*)
    die "'$ip' is not a dotted-quad IPv4 address"
    ;;
esac
[[ "$ip" =~ $ipv4 ]] || die "'$ip' is not a dotted-quad IPv4 address (each octet 0-255, no leading zeros)"

[ -f "$SOURCE" ] || die "missing $SOURCE"
grep -qF "$PLACEHOLDER" "$SOURCE" \
  || die "$SOURCE no longer contains $PLACEHOLDER; nothing to localize"

tmp="$DEST.tmp.$$"
trap 'rm -f "$tmp"' EXIT

# The replacement side is a validated dotted quad, so it needs no sed escaping;
# `|` is the delimiter because the token contains no `|`.
sed "s|${PLACEHOLDER}|${ip}|g" "$SOURCE" >"$tmp"

if grep -qF "$PLACEHOLDER" "$tmp"; then
  die "substitution left $PLACEHOLDER in the output; refusing to write $DEST"
fi

mv -- "$tmp" "$DEST"
trap - EXIT

echo "localize: wrote $DEST with ${PLACEHOLDER} -> ${ip} (firewall source ${ip}/32)"
echo "localize: plan/apply with -c ${DEST#"$SCRIPT_DIR/../"}"

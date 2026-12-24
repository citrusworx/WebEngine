#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/../../.."
if [[ "$(node -p 'process.versions.node.split(".")[0]')" != 24 ]]; then
    echo "Run the packed Nectarine consumer gate on Node 24." >&2
    exit 1
fi

scratch=$(mktemp -d "${TMPDIR:-/tmp}/seltzer-nectarine.XXXXXX")
trap 'rm -rf -- "$scratch"' EXIT

yarn workspace @citrusworx/seltzer build
yarn workspace @citrusworx/nectarine build
yarn workspace @citrusworx/webengine build

tarballs=()
for workspace in libraries/{seltzer,nectarine,types} engines/webengine; do
    tarball=$(cd "$workspace" && npm pack --ignore-scripts --quiet --pack-destination "$scratch")
    tarballs+=("./$tarball")
done

cp libraries/seltzer/test/packed-nectarine.test.mjs "$scratch/"
cp -R engines/webengine/src/__fixtures__/nectarine-project "$scratch/"
cd "$scratch"
printf '{"name":"packed-nectarine-consumer","private":true}\n' > package.json
npm install --ignore-scripts --engine-strict --omit=optional --no-audit --no-fund "${tarballs[@]}"
node --test packed-nectarine.test.mjs

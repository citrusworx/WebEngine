# syntax=docker/dockerfile:1.7

# KiwiEngine: one image, one process. Seltzer serves the static site and the two
# JSON routes (`/api/health`, `/api/stack`).
#
# Build context is the repository root, because the site build reads the
# workspace it describes:
#
#   * `@citrusworx/juiceui` at its tracked `dist`
#   * every workspace `package.json` in the stack register (`front/scripts/versions.mjs`)
#   * `docs/status.json` for the generated `/status/` drift table (`front/scripts/check-content.mjs`)
#
#   docker build -f apps/kiwiengine/docker/Dockerfile -t kiwiengine-site .
#
# The libraries are consumed at their published versions. Rebuilding them here
# would substitute a different stylesheet and runtime for the audited one.
#
# The hardening (non-root, read-only filesystem, no capabilities, dropped
# privileges) is the CitrusWorx image's; the Content-Security-Policy that pairs
# with it lives in `server/src/headers.ts` and carries no font origins.

FROM node:24-bookworm AS workspace
WORKDIR /workspace
RUN corepack enable
COPY . .
RUN yarn install --immutable

FROM workspace AS build
# Site, precompressed sidecars, then the compiled server.
RUN yarn workspace @citrusworx/kiwiengineapp build

# ---- runtime ----
# The only runtime dependency is Seltzer, which imports node: builtins and
# nothing else. The rest is generated output plus the data files the server
# reads at startup: the stack register and the manifests it resolves versions
# from. Layout mirrors the repository, because `server/dist/content.js` resolves
# `../../front/src/content/stack.mjs` and `front/scripts/versions.mjs` walks four
# directories up for the workspace manifests.
#
# If the register gains a package, add its manifest here: the server throws at
# startup ("no resolved manifest version") instead of serving a stale version.
FROM node:24-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

COPY --from=build /workspace/apps/kiwiengine/front/dist ./apps/kiwiengine/front/dist
COPY --from=build /workspace/apps/kiwiengine/front/src/content/stack.mjs ./apps/kiwiengine/front/src/content/stack.mjs
COPY --from=build /workspace/apps/kiwiengine/front/scripts/versions.mjs ./apps/kiwiengine/front/scripts/versions.mjs
COPY --from=build /workspace/apps/kiwiengine/server/dist ./apps/kiwiengine/server/dist

COPY --from=build /workspace/engines/webengine/package.json ./engines/webengine/package.json
COPY --from=build /workspace/libraries/juice/package.json ./libraries/juice/package.json
COPY --from=build /workspace/libraries/sig/package.json ./libraries/sig/package.json
COPY --from=build /workspace/libraries/seltzer/package.json ./libraries/seltzer/package.json
COPY --from=build /workspace/libraries/nectarine/package.json ./libraries/nectarine/package.json
COPY --from=build /workspace/libraries/grapevine/package.json ./libraries/grapevine/package.json
COPY --from=build /workspace/libraries/types/package.json ./libraries/types/package.json
COPY --from=build /workspace/libraries/dns/package.json ./libraries/dns/package.json
COPY --from=build /workspace/libraries/stenzil/package.json ./libraries/stenzil/package.json
COPY --from=build /workspace/packages/kiwipress/package.json ./packages/kiwipress/package.json

COPY --from=build /workspace/libraries/seltzer/package.json ./node_modules/@citrusworx/seltzer/package.json
COPY --from=build /workspace/libraries/seltzer/dist ./node_modules/@citrusworx/seltzer/dist

USER node
EXPOSE 3011

HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3011/api/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "apps/kiwiengine/server/dist/server.js"]

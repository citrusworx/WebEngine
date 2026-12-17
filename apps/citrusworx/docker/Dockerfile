# syntax=docker/dockerfile:1.7

# CitrusWorx: one image, one process. Seltzer serves the site and the content API.
#
# Build context is the repository root: the site imports the workspace packages
# `@citrusworx/juiceui` and `@citrusworx/sigjs`, and the server imports
# `@citrusworx/seltzer`. `apps/citrusworx/docker/Dockerfile.dockerignore` narrows
# that context and explains why the libraries' tracked dist trees are inputs.
#
#   docker build -f apps/citrusworx/docker/Dockerfile -t citrusworx-site .
#
# The libraries are consumed at their published versions. Rebuilding them here
# would substitute a different stylesheet and runtime for the audited one, and
# Juice and Sig cannot bootstrap from source in either order.

FROM node:24-bookworm AS workspace
WORKDIR /workspace
RUN corepack enable
COPY . .
RUN yarn install --immutable

FROM workspace AS build
# Site, precompressed sidecars, then the server.
RUN yarn workspace @citrusworx/citrusworxapp build

# ---- runtime ----
# Seltzer has no dependencies and imports only node: builtins, so the runtime is
# the compiled server, the built site, the canonical content register and that
# one package. The relative layout is what the server resolves against.
FROM node:24-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

COPY --from=build /workspace/apps/citrusworx/front/dist ./front/dist
COPY --from=build /workspace/apps/citrusworx/front/src/content/products.mjs ./front/src/content/products.mjs
COPY --from=build /workspace/apps/citrusworx/server/dist ./server/dist
COPY --from=build /workspace/libraries/seltzer/package.json ./node_modules/@citrusworx/seltzer/package.json
COPY --from=build /workspace/libraries/seltzer/dist ./node_modules/@citrusworx/seltzer/dist

USER node
EXPOSE 3011

HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3011/api/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server/dist/server.js"]
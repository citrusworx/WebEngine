# syntax=docker/dockerfile:1

# One workspace stage so Yarn workspace symlinks stay valid at runtime.
FROM node:24-bookworm AS workspace
WORKDIR /workspace
RUN corepack enable
COPY . .
RUN yarn install --immutable
RUN yarn exec tsc -b libraries/types \
    && yarn workspace @citrusworx/nectarine build \
    && yarn workspace @citrusworx/seltzer build \
    && yarn workspace @citrusworx/webengine build \
    && yarn workspace @citrusworx/miamakes-shared build \
    && yarn workspace @citrusworx/sigjs build \
    && yarn workspace @citrusworx/juiceui build \
    && yarn workspace @citrusworx/miamakes-back build

FROM workspace AS front-build
RUN yarn workspace @citrusworx/miamakes build

FROM nginx:stable-alpine AS front
COPY apps/miamakes/docker/nginx.conf /etc/nginx/conf.d/default.conf
RUN sed -i 's/\r$//' /etc/nginx/conf.d/default.conf
COPY --from=front-build /workspace/apps/miamakes/front/dist /usr/share/nginx/html

FROM workspace AS api
WORKDIR /workspace/apps/miamakes/back
USER node
CMD ["node", "dist/server.js"]

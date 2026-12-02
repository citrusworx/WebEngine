FROM node:24-bookworm AS workspace
WORKDIR /workspace
RUN corepack enable
COPY . .
RUN yarn install --immutable
RUN yarn workspace @citrusworx/dns build

FROM workspace AS front-build
RUN yarn workspace @citrusworx/sigjs build \
    && yarn workspace @citrusworx/juiceui build \
    && yarn workspace @citrusworx/kiwipressapp-front build

FROM nginx:stable-alpine AS front
COPY libraries/grapevine/examples/blueprints/kiwipress-compose/stack/local/front.conf /etc/nginx/conf.d/default.conf
COPY --from=front-build /workspace/apps/kiwipress/front/dist/ /usr/share/nginx/html/

FROM workspace AS backend
RUN yarn exec tsc -b libraries/types \
    && yarn workspace @citrusworx/nectarine build \
    && yarn workspace @citrusworx/seltzer build \
    && yarn workspace @citrusworx/kiwipress build \
    && yarn workspace @citrusworx/grapevine build \
    && yarn workspace @citrusworx/kiwipressapp-back build \
    && install -d -o node -g node /workspace/apps/kiwipress/back/data
WORKDIR /workspace/apps/kiwipress/back
USER node
CMD ["node", "dist/server.js"]

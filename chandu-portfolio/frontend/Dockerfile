FROM node:24-bookworm-slim AS build
WORKDIR /site/frontend
COPY frontend/package*.json ./
RUN npm ci --no-audit
COPY shared /site/shared
COPY frontend .
ARG SITE_URL
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build && npm prune --omit=dev
FROM node:24-bookworm-slim
WORKDIR /site/frontend
COPY --from=build --chown=node:node /site/frontend ./
USER node
ENV NEXT_TELEMETRY_DISABLED=1
CMD ["npm","start"]

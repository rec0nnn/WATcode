# Image for the Node services (api, worker). Pick one with --build-arg APP=api|worker.
# Node runs the TypeScript sources directly (type stripping), so there is no build step.
ARG NODE_VERSION=24

FROM node:${NODE_VERSION}-alpine AS deps
ARG APP
WORKDIR /app
# Copy only manifests first, so dependency installs are cached until a package.json changes.
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/worker/package.json apps/worker/
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/
COPY packages/runner/package.json packages/runner/
RUN npm ci --omit=dev --workspace=@rp/${APP} --ignore-scripts

FROM node:${NODE_VERSION}-alpine
ARG APP
ENV NODE_ENV=production APP=${APP}
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY packages/shared/package.json packages/shared/
COPY packages/shared/src packages/shared/src
COPY packages/runner/package.json packages/runner/
COPY packages/runner/src packages/runner/src
COPY apps/${APP}/package.json apps/${APP}/
COPY apps/${APP}/src apps/${APP}/src
# The official image ships an unprivileged "node" user.
USER node
CMD ["sh", "-c", "exec node apps/$APP/src/main.ts"]

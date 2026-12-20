# Image for the Node services (api, worker, migrate). Pick one with --build-arg APP=<name>.
# Node runs the TypeScript sources directly (type stripping), so there is no build step.
ARG NODE_VERSION=24

FROM node:${NODE_VERSION}-alpine AS deps
ARG APP
WORKDIR /app
# Copy only manifests first, so dependency installs are cached until a package.json changes.
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/worker/package.json apps/worker/
COPY apps/migrate/package.json apps/migrate/
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/
COPY packages/runner/package.json packages/runner/
COPY packages/problems/package.json packages/problems/
COPY packages/db/package.json packages/db/
RUN npm ci --omit=dev --workspace=@rp/${APP} --ignore-scripts

FROM node:${NODE_VERSION}-alpine
ARG APP
ENV NODE_ENV=production APP=${APP}
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
# Every internal package: small, and simpler than tracking which app needs which.
COPY packages/shared/package.json packages/shared/
COPY packages/shared/src packages/shared/src
COPY packages/runner/package.json packages/runner/
COPY packages/runner/src packages/runner/src
COPY packages/problems/package.json packages/problems/
COPY packages/problems/src packages/problems/src
COPY packages/db/package.json packages/db/
COPY packages/db/src packages/db/src
COPY packages/db/drizzle packages/db/drizzle
# The problem bank, read by the migrate service.
COPY problems problems
COPY apps/${APP}/package.json apps/${APP}/
COPY apps/${APP}/src apps/${APP}/src
# The official image ships an unprivileged "node" user.
USER node
CMD ["sh", "-c", "exec node apps/$APP/src/main.ts"]

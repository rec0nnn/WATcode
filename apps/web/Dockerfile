# Build the static site, then serve it with an unprivileged nginx that also proxies /api.
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/
RUN npm ci --workspace=@rp/web --ignore-scripts
COPY tsconfig.base.json ./
COPY packages/shared packages/shared
COPY apps/web apps/web
RUN npm run build --workspace=@rp/web

FROM nginxinc/nginx-unprivileged:1.29-alpine
COPY apps/web/nginx/default.conf apps/web/nginx/security-headers.inc /etc/nginx/conf.d/
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
EXPOSE 8080

ARG NODE_VERSION=24

FROM node:${NODE_VERSION}-alpine AS dependencies
WORKDIR /app
COPY package.json package-lock.json tsconfig.base.json ./
COPY frontend/package.json frontend/package.json
COPY backend/package.json backend/package.json
RUN npm ci

FROM dependencies AS frontend-build
COPY frontend/ frontend/
RUN npm run build --workspace @spot/frontend

FROM dependencies AS backend-build
COPY backend/ backend/
RUN npm run build --workspace @spot/backend

FROM nginx:stable-alpine AS frontend
ENV BACKEND_URL=http://backend:3001
COPY frontend/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=frontend-build /app/frontend/build/client /usr/share/nginx/html
EXPOSE 80

FROM node:${NODE_VERSION}-alpine AS backend-dependencies
WORKDIR /app
COPY package.json package-lock.json ./
COPY frontend/package.json frontend/package.json
COPY backend/package.json backend/package.json
RUN npm ci --omit=dev --workspace @spot/backend

FROM node:${NODE_VERSION}-alpine AS backend
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3001
COPY --from=backend-dependencies /app/node_modules ./node_modules
COPY backend/package.json backend/package.json
COPY --from=backend-build /app/backend/dist backend/dist
USER node
EXPOSE 3001
CMD ["node", "--enable-source-maps", "backend/dist/main.js"]

# Souq: build the Vue client, run Express (serves API + client), SQLite + uploads on a mounted volume.
FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY client/package*.json client/
RUN cd client && npm ci
COPY client client
RUN cd client && npm run build

FROM node:22-bookworm-slim
ENV NODE_ENV=production PORT=8080 DB_FILE=/data/souq.db UPLOAD_DIR=/data/uploads
WORKDIR /app
COPY server/package*.json server/
RUN cd server && npm ci --omit=dev
COPY server server
COPY --from=build /app/client/dist client/dist
EXPOSE 8080
# seed creates the admin (needs ADMIN_PASSWORD) and default categories; then start
CMD ["sh", "-c", "mkdir -p /data/uploads && cd server && node seed.js && node index.js"]

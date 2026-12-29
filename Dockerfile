FROM docker.io/library/node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN npm ci
COPY . .
RUN npm run build

# O servidor não tem dependências: roda direto no Node.
FROM docker.io/library/node:24-alpine
WORKDIR /app
COPY servidor/package.json ./
COPY servidor/src ./src
COPY --from=build /app/dist ./dist
ENV PORT=8080 DATA_DIR=/data STATIC_DIR=/app/dist NODE_ENV=production
RUN mkdir /data && chown node:node /data
USER node
EXPOSE 8080
CMD ["node", "src/servidor.ts"]

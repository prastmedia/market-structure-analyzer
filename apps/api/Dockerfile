FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
COPY apps/api/package.json ./apps/api/package.json
RUN npm install
COPY tsconfig.base.json ./
COPY apps/api ./apps/api
RUN npm --workspace @msa/api run build

FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY package*.json ./
COPY apps/api/package.json ./apps/api/package.json
RUN npm install --omit=dev
COPY --from=build /app/apps/api/dist ./apps/api/dist
WORKDIR /app/apps/api
EXPOSE 3000
CMD ["node", "dist/server.js"]
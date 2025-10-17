FROM node:20-slim AS builder
WORKDIR /app
COPY package.json package-lock.json .
RUN npm ci --production
COPY . .
RUN npm run build

FROM node:20-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/uploads ./uploads
EXPOSE 4000
CMD ["node","dist/index.js"]

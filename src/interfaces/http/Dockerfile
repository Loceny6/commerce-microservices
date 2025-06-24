FROM node:20-slim AS builder

WORKDIR /app

COPY ./package*.json ./
RUN npm install

COPY . .

RUN npm run generate

FROM node:20-slim

WORKDIR /app

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
COPY --from=builder /app/tsconfig.json ./
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/src/lib ./src/lib
COPY --from=builder /app/src/interfaces/http ./src/interfaces/http
COPY --from=builder /app/docs/swagger ./docs/swagger

EXPOSE 5000

CMD ["npm", "run", "server"]

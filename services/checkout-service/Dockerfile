FROM node:20-alpine AS builder

WORKDIR /app

COPY ./package*.json ./
RUN npm install
COPY . .
COPY ./prisma ./prisma
COPY ./tsconfig.json ./
COPY ./src/lib ./src/lib
COPY ./docs/swagger ./docs/swagger

RUN npm run generate

FROM node:20-alpine

WORKDIR /app

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/src/lib ./src/lib
COPY --from=builder /app/tsconfig.json  ./tsconfig.json
COPY --from=builder /app/backend ./backend
COPY --from=builder /app/docs/swagger ./docs/swagger

EXPOSE 5000

CMD ["npm", "run","server"]
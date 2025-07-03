
FROM node:20-slim AS build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN npm run build

FROM node:20-slim

WORKDIR /app

COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./
COPY --from=builder /app/tsconfig.json  ./
#COPY --from=builder /app/docs/swagger ./docs/swagger

ENV NODE_ENV=production

EXPOSE 5001

CMD ["node", "dist/src/index.js"]

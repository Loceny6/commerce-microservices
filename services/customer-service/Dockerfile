
FROM node:20-slim AS build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN npm run prisma:generate

FROM node:20-slim

WORKDIR /app

COPY --from=build /app/src ./src
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./
COPY --from=build /app/tsconfig.json  ./
#COPY --from=build /app/docs/swagger ./docs/swagger

RUN apt-get update && \
    apt-get install -y netcat-openbsd && \
    apt-get install -y openssl && \
    apt-get clean && rm -rf /var/lib/apt/lists/*

ENV NODE_ENV=production

EXPOSE 5003

ENV TSCONFIG_PATHS_TS_CONFIG=./tsconfig.json
CMD ["npm", "run", "dev"]


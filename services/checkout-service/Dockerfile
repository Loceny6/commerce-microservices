
FROM node:20-slim AS build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

FROM node:20-slim

WORKDIR /app

COPY --from=build /app/src ./src
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./
COPY --from=build /app/tsconfig.json  ./
#COPY --from=build /app/docs/swagger ./docs/swagger


ENV NODE_ENV=production

EXPOSE 5002

ENV TSCONFIG_PATHS_TS_CONFIG=./tsconfig.json
CMD ["npm", "run", "dev"]


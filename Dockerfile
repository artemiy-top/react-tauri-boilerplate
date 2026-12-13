# syntax=docker/dockerfile:1

FROM oven/bun:1-debian AS build
WORKDIR /app

COPY . .
RUN if [ -f bun.lock ]; then bun install --frozen-lockfile; else bun install; fi
RUN bun run build

FROM oven/bun:1-debian AS runtime
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY --from=build /app/package.json /app/bun.lock ./
RUN bun install --frozen-lockfile --production

COPY --from=build /app/build ./build
COPY --from=build /app/db/schema.sql ./db/schema.sql
COPY --from=build /app/scripts/migrate.ts ./scripts/migrate.ts

EXPOSE 3000

USER bun

CMD ["sh", "-c", "bun scripts/migrate.ts && exec bun ./build/server/index.js"]

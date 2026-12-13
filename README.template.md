# <Name>

Bun + React Router 8 (framework mode, SSR) + Hono + PostgreSQL + Tauri 2.

## Запуск

```bash
bun install
cp .env.example .env

# PostgreSQL необязателен: без него приложение тоже работает
docker compose up -d db
bun run db:setup

bun run dev          # http://localhost:3000
```

Production:

```bash
bun run build
bun run start        # Bun.serve, PORT (по умолчанию 3000)
```

## PostgreSQL

- Драйвер — встроенный `Bun.SQL`, отдельная библиотека не нужна.
- `DATABASE_URL` читается из окружения; `.env` подхватывается Bun.
- Схема: `db/schema.sql`; демо-данные: `db/seed.sql`.
- `bun run db:setup` — схема + сид (локально).
- `bun run db:migrate` — только схема (используется в Docker).

## Tauri

```bash
bun run tauri dev
bun run tauri build --bundles appimage   # Linux
```

Desktop запускает Bun-sidecar с `build/server/index.js`; Android открывает URL задеплоенного сервера (sidecar на mobile не поддерживается).

## Деплой

Workflow `.github/workflows/deploy.yml` собирает Docker-образ и отправляет его в `sky-deploy`.

1. Добавьте секрет `DEPLOY_KEY`.
2. Опционально переменную `DEPLOY_SERVER` (по умолчанию `https://deploy.sky-public.ru`).
3. Сделайте push в `master` или запустите workflow `Deploy` вручную.

Контейнер при старте применяет `db/schema.sql` и запускает Bun SSR-сервер. При `postgres: true` шлюз создаёт PostgreSQL и прокидывает `DATABASE_URL`.

## Структура

```text
app/               React Router routes, Hono server, Bun.SQL
db/                schema.sql, seed.sql
scripts/           миграции, db-setup, Tauri sidecar
src-tauri/         Tauri desktop/Android
.github/workflows  deploy.yml (sky-deploy)
Dockerfile         production Bun SSR
```
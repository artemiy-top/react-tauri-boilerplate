# <Name>

Bun + React Router 8 (framework mode, SSR) + Hono + PostgreSQL + Tauri 2.

## Запуск

```bash
bun run dev          # http://localhost:3000
```

`bun run dev` сам поднимает PostgreSQL в Docker, ждёт готовности, применяет миграции и сид и запускает dev-сервер (`.env` создаётся из `.env.example` при первом запуске). Docker должен быть запущен.

Альтернативы:

```bash
bun run dev:server   # только dev-сервер, без БД
docker compose up -d db && bun run db:setup   # поднять БД вручную
```

Production:

```bash
bun run build
bun run start        # Bun.serve, PORT (по умолчанию 3000)
```

## PostgreSQL

- Драйвер — встроенный `Bun.SQL`, отдельная библиотека не нужна.
- `DATABASE_URL` читается из окружения; `.env` подхватывается Bun.
- Миграции: `db/migrations/NNNN_name.sql`; демо-данные: `db/seed.sql`.
- `bun run db:up` — поднять/дождаться Docker Postgres.
- `bun run db:setup` — миграции + сид (локально).
- `bun run db:migrate` — применить только новые миграции (используется в Docker).
- `bun run db:diff` — сравнить существующую БД с миграциями и сгенерировать миграцию-разницу (`--dry-run` печатает SQL без записи файла).
- `bun run db:dump` — дамп схемы `public` в `db/dump.sql` (`--output`, `--stdout`).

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

Контейнер при старте применяет неприменённые миграции из `db/migrations` и запускает Bun SSR-сервер. При `postgres: true` шлюз создаёт PostgreSQL и прокидывает `DATABASE_URL`.

## Структура

```text
app/               React Router routes, Hono server, Bun.SQL
db/                migrations/, seed.sql
scripts/           dev-скрипты, миграции, db-setup, Tauri sidecar
src-tauri/         Tauri desktop/Android
.github/workflows  deploy.yml (sky-deploy)
Dockerfile         production Bun SSR
```
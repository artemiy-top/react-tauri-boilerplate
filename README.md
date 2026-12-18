# React Router + Bun + Hono + PostgreSQL + Tauri

Шаблон для приложения с SSR: React Router 8 в framework mode, сервер на Bun и Hono, PostgreSQL через нативный `Bun.SQL`, файловый роутинг и Tauri 2 для desktop и Android.

## Быстрый старт

```bash
bun run dev          # http://localhost:3000
```

`bun run dev` сам поднимает PostgreSQL в Docker, ждёт готовности, применяет миграции и сид (`.env` создаётся из `.env.example` при первом запуске). Docker должен быть запущен.

Альтернативы:

```bash
bun run dev:server   # только dev-сервер, без БД
docker compose up -d db && bun run db:setup   # поднять БД вручную
```

Без БД страницы работают, на `/notes` появится подсказка, как подключить БД.

## Команды

| Команда | Что делает |
| --- | --- |
| `bun run dev` | Postgres в Docker + схема/сид + dev-сервер (SSR, HMR) |
| `bun run dev:server` | только dev-сервер, без БД |
| `bun run db:up` | поднять/дождаться Docker Postgres |
| `bun run build` | production-сборка |
| `bun run start` | запуск собранного Bun-сервера |
| `bun run typecheck` | typegen + проверка TypeScript |
| `bun run db:setup` | миграции и демо-данные |
| `bun run db:migrate` | применить только новые миграции (используется в Docker) |
| `bun run db:diff` | сравнить локальную БД с миграциями и сгенерировать миграцию-разницу |
| `bun run db:dump` | дамп схемы `public` из `DATABASE_URL` в `db/dump.sql` |
| `bun run sidecar:build` | Bun-бинарник для Tauri desktop |
| `bun run scaffold` | локальный запуск скаффолдера |
| `bun run tauri` | Tauri CLI |

Если установлен `mise`, доступны `mise dev`, `mise build` и `mise start`.

## PostgreSQL

- Драйвер — встроенный `Bun.SQL`, отдельная библиотека не нужна.
- Миграции лежат в `db/migrations/NNNN_name.sql`, демо-данные — в `db/seed.sql`.
- Применённые миграции и их SHA-256 хранятся в таблице `schema_migrations`. Изменять уже применённый файл нельзя — создайте следующую миграцию.
- `bun run db:migrate` применяет только новые миграции: ждёт доступности БД, берёт advisory lock, выполняет каждую миграцию в транзакции и проверяет контрольные суммы.
- `bun run db:setup` применяет миграции и добавляет демо-данные, если таблица `notes` пуста.
- `bun run db:diff` подключается к существующей БД из `DATABASE_URL`, собирает эталон из всех миграций во временной схеме и генерирует следующую миграцию с разницей (`db/migrations/NNNN_diff.sql`). `--dry-run` печатает SQL без записи файла, `--name <суффикс>` задаёт имя. Скрипт покрывает таблицы, колонки, индексы и constraints; сгенерированный SQL нужно проверить перед применением.
- `bun run db:dump` сохраняет DDL-схему `public` из существующей БД в `db/dump.sql` (`--output <путь>` меняет файл, `--stdout` печатает в консоль). Данные не дампятся; таблица `schema_migrations` исключается.
- Строка подключения — `DATABASE_URL` в `.env`.
- Локальный `docker compose` использует порт `5435`, чтобы не мешать другому PostgreSQL на `5432`.

## Tauri

```bash
bun run tauri dev
bun run tauri build --bundles appimage
```

Desktop-приложение запускает собранный Bun-сервер как sidecar на `127.0.0.1:3210`. Android-приложение открывает URL задеплоенного сервера: sidecar на мобильных платформах не поддерживается.

Для Android нужны JDK, Android SDK и NDK. Адрес сервера для эмулятора задан в `src-tauri/tauri.android.conf.json` (`10.0.2.2`); для реального устройства укажите LAN-IP, для release — HTTPS-URL.

## Деплой

Workflow `.github/workflows/deploy.yml` собирает Docker-образ и отправляет его в `sky-deploy`. Шлюз создаёт приложение в Coolify, при `postgres: true` — PostgreSQL, и выдаёт домен.

1. Добавьте в GitHub секрет `DEPLOY_KEY` — ключ шлюза.
2. При необходимости задайте переменную `DEPLOY_SERVER` (по умолчанию `https://deploy.sky-public.ru`).
3. Сделайте push в `master` или запустите `Deploy` вручную.

Если `DEPLOY_KEY` не задан, push пропускает деплой с предупреждением, а ручной запуск завершается ошибкой.

Docker-образ можно проверить локально:

```bash
docker build -t rr-bun-tauri .
docker run --rm -p 3000:3000 -e DATABASE_URL=postgres://app:app@host:5432/app rr-bun-tauri
```

При старте контейнер применяет неприменённые миграции из `db/migrations` и запускает Bun-сервер.

## Создать новый проект

Без публикации в npm — прямо из GitHub:

```bash
bunx github:artemiy-top/react-tauri-boilerplate#master my-app
```

Bun кэширует git-пакеты: если `master` обновился, а команда запускает старую версию, выполните `bun pm cache rm` или укажите `#<commit>` вместо `#master`.

Или после публикации пакета:

```bash
bunx create-rr-bun-tauri my-app
```

Параметры скаффолдера:

```text
--name <name>        имя проекта и Tauri productName
--identifier <id>    Tauri identifier
--no-install         не запускать bun install
--no-git             не запускать git init
--force              писать в непустой каталог
```

Скаффолдер подставляет имя в `package.json` и `src-tauri/tauri.conf.json`, создаёт `.gitignore`, `.env.example` и `.dockerignore`.

## Структура

```text
app/
  routes/            страницы и файловый роутинг
  db/                Bun.SQL, типы и запросы
  components/        компоненты страниц
  server.ts          Hono-сервер и /api/health
db/
  migrations/        SQL-миграции (NNNN_name.sql)
  seed.sql           демо-данные
scripts/
  scaffold/          create-rr-bun-tauri
  migrate.ts         запуск миграций при старте контейнера
  db-diff.ts         генерация миграции по разнице с БД
  db-setup.ts        локальные миграции и сид
  build-sidecar.ts   сборка Bun-sidecar для Tauri
src-tauri/           desktop/Android оболочка
.github/workflows/   deploy.yml
Dockerfile           production-образ Bun
```

## Требования

- Bun 1.4+
- Rust и системные библиотеки Tauri
- Для Android: JDK 17+, Android SDK и NDK
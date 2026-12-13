# React Router 8 + Bun + Hono + PostgreSQL + Tauri

Пример полностью рабочего стека: SSR на React Router framework mode, production-сервер на Bun через `react-router-hono-server`, PostgreSQL, файловый роутинг и Tauri 2 для desktop/Android.

## Версии (проверены в этом проекте)

| Компонент | Версия |
| --- | --- |
| Bun | 1.4.5 |
| React Router | 8.5.4 |
| `react-router-hono-server` | 4.2.0 |
| Hono | 4.13.26 |
| Vite | 8.4.2 |
| React / React DOM | 19.3.1 |
| TypeScript | 5.9.3 |
| postgres.js | 4.3.0 |
| Tauri | 2.13.1 |

`react-router-hono-server@4.2.0` требует `react-router ^8.5.3`, `vite >=8.3.0`, `hono ^4.13.23`. Hono 5 пока не поддерживается адаптером, поэтому зафиксирован 4.13.x. `@react-router/node` и `@react-router/serve` удалены намеренно: с Bun используется Web Streams-рендерер React Router.

## Архитектура

```text
Web:      browser ──HTTP──> Bun.serve + Hono ──> React Router SSR (build/server)
                              └─ static: build/client

Desktop:  Tauri webview ──HTTP──> sidecar Bun-сервер 127.0.0.1:3210 ──> SSR
          ресурсы приложения: build/client

Android:  Tauri webview ──HTTPS──> развёрнутый Bun-сервер
          (sidecar на mobile не поддерживается)
```

Почему так:

- **Web/desktop** получают настоящий SSR: Hono-сервер и есть production runtime.
- **Desktop** запускает `build/server/index.js`, скомпилированный Bun в автономный бинарник. Tauri кладёт `build/client` в resources и передаёт серверу cwd = resource dir — адаптер ищет ассеты по пути `build/client`.
- **Android** не может запускать Bun-sidecar: Tauri `externalBin` не поставляется на mobile. Android-шелл открывает URL задеплоенного сервера. Это ограничение платформы, а не проекта.

## Требования

- Bun >= 1.4
- Rust (для Tauri)
- Linux-зависимости Tauri: `webkit2gtk-4.1`, `gtk3`, `librsvg`, `libsoup3` (на CachyOS/Arch уже стоят)
- Для Android дополнительно: JDK 17+, Android SDK, NDK, `ANDROID_HOME`/`NDK_HOME` (в этом окружении отсутствуют)

## Использование через bunx

Корневой пакет — одновременно рабочий пример и скаффолдер `create-rr-bun-tauri`.

```bash
bunx create-rr-bun-tauri my-app
# эквивалентно:
bun create rr-bun-tauri my-app
```

Без публикации в npm — напрямую из GitHub (ветка `master`):

```bash
bunx github:artemiy-top/react-tauri-boilerplate#master my-app
```

Bun сам скачивает репозиторий, устанавливает зависимости пакета и запускает `bin` из `package.json`. Репозиторий публичный: https://github.com/artemiy-top/react-tauri-boilerplate. Команда проверена на нём (см. «Что реально проверено»).

Опции:

```text
--name <name>        human name и Tauri productName (по умолчанию из каталога)
--identifier <id>    Tauri identifier (по умолчанию dev.example.<slug>)
--no-install         не запускать bun install
--no-git             не запускать git init
-f, --force          писать в непустой каталог
```

Скаффолдер копирует шаблон, подставляет `name` в `package.json`, `productName`/`identifier`/заголовок окна в `src-tauri/tauri.conf.json`, генерирует `.gitignore`, `.env.example`, `.dockerignore` и убирает из сгенерированного проекта метаданные публикации (`bin`, `files`, `private`, скрипт `scaffold`).

Локальная проверка без публикации:

```bash
bun scripts/create.ts /tmp/my-app --no-install --no-git
# или собрать tarball и проверить его установку:
bun pm pack
mkdir /tmp/try && cd /tmp/try
printf '{"private":true}\n' > package.json
bun add /path/to/create-rr-bun-tauri-0.1.0.tgz
bunx create-rr-bun-tauri my-app
```

Публикация нужна только если хочется короткую команду из npmjs:

```bash
bun publish          # или npm publish; нужен npm login / NPM_TOKEN
```

После публикации `bunx create-rr-bun-tauri` работает у любого пользователя Bun. Альтернатива без npm — `bunx github:artemiy-top/react-tauri-boilerplate#master my-app`; `bun create github:artemiy-top/react-tauri-boilerplate my-app` копирует репозиторий как есть, без подстановки имени и identifier.

## Быстрый старт (web)

```bash
bun install
cp .env.example .env

# PostgreSQL (необязательно; без БД приложение тоже работает)
docker compose up -d db
bun run db:setup

bun run dev          # http://localhost:3000
```

Dev-сервер слушает `0.0.0.0:3000` (`server.host: true` в `vite.config.ts`) — это нужно Android-эмулятору (`10.0.2.2`) и устройствам в LAN. Если такой доступ не нужен, уберите `host` из конфига Vite.

Production:

```bash
bun run build
bun run start        # Bun.serve, порт из PORT (по умолчанию 3000)
```

Проверки:

```bash
curl http://localhost:3000/api/health
curl http://localhost:3000/notes
bun run typecheck
```

## PostgreSQL

- Драйвер: `postgres` (postgres.js), работает и в Bun, и в dev-режиме Vite.
- Схема: `db/schema.sql`, демо-данные: `db/seed.sql`.
- Инициализация: `bun run db:setup` (идемпотентно).
- `DATABASE_URL` читается из окружения. Bun автоматически загружает `.env`; в dev React Router также подхватывает `.env`.
- Без `DATABASE_URL` страницы рендерятся, health отдаёт `db.status = "unconfigured"`, запись в notes недоступна.

Локальный Postgres из `docker-compose.yml` слушает **5435**, чтобы не конфликтовать с типовым локальным 5432.

## Деплой (sky-deploy)

В `.github/workflows/deploy.yml` интегрирован workflow из соседнего проекта `sky-deploy`:

- GitHub Actions собирает этот `Dockerfile` (multi-stage: Bun + `react-router build`).
- Образ `docker save | gzip` отправляется на шлюз `POST {DEPLOY_SERVER}/v1/deploy` с `Authorization: Bearer DEPLOY_KEY` и `X-Deploy-Spec`.
- Шлюз создаёт приложение в Coolify, при `postgres: true` — PostgreSQL, выдаёт домен `<domain>.sky-public.ru` и прокидывает `DATABASE_URL` в контейнер.
- Контейнер при старте выполняет `bun scripts/migrate.ts` (применяет `db/schema.sql`), затем запускает Bun SSR-сервер.

Настройка репозитория:

1. `Settings → Secrets and variables → Actions → Secrets`: `DEPLOY_KEY` — ключ, выданный шлюзом.
2. Опционально `Variables`: `DEPLOY_SERVER` (по умолчанию `https://deploy.sky-public.ru`).
3. Запустить `Actions → Deploy → Run workflow` или сделать push в `master`.

Входы: `name`, `domain`, `port` (3000), `postgres` (true), `runner` (JSON-массив), `context`, `dockerfile`. При push в `master` используются значения по умолчанию: имя и домен выводятся из имени репозитория, `postgres: true`. Для self-hosted: `runner='["self-hosted","linux"]'`; на раннере нужны Docker, `curl`, `jq`.

Повторное использование из другого репозитория (ветка `master`):

```yaml
jobs:
  deploy:
    uses: owner/repo/.github/workflows/deploy.yml@master
    secrets:
      DEPLOY_KEY: ${{ secrets.DEPLOY_KEY }}
    with:
      name: my-app
      postgres: true
```

Локальная проверка образа:

```bash
docker build -t rr-bun-tauri .
docker run --rm -p 3000:3000 -e DATABASE_URL=postgres://app:app@host:5432/app rr-bun-tauri
```

`db:setup` (сид демо-данных) — только для локальной разработки; в production миграция создаёт схему без демо-записей.

## Tauri desktop

```bash
bun run tauri dev                        # beforeDevCommand запускает bun run dev, webview открывает localhost:3000
bun run tauri build --bundles appimage   # Linux: bun run build && bun run sidecar:build, затем AppImage
```

На Linux без `dpkg-deb`/`rpmbuild` собирайте конкретный формат через `--bundles` (проверен `appimage`). На macOS/Windows флаг не нужен.

Что происходит в release:

1. `scripts/build-sidecar.ts` компилирует `build/server/index.js` в `src-tauri/binaries/rr-server-<target-triple>` (`bun build --compile`, ~152 MB).
2. Tauri кладёт бинарник как `externalBin`, а `build/client` — в resources.
3. Rust в `setup` спавнит sidecar с `PORT=3210`, `NODE_ENV=production`, cwd = resource dir, ждёт TCP-порт и навигирует окно на `http://127.0.0.1:3210`.
4. На выходе приложения sidecar убивается через `RunEvent::Exit`.

Окно создаётся скрытым (`visible: false`) и показывается после старта сервера — без мигания ошибки соединения.

`DATABASE_URL` sidecar наследует из окружения, в котором запущено приложение. При запуске собранного GUI из десктопного лаунчера переменная может отсутствовать — тогда desktop работает без БД. Для постоянной конфигурации передавайте env через системный сервис/лаунчер или добавьте `.env` в cwd ресурсов.

### Пересборка sidecar отдельно

```bash
bun run build
bun run sidecar:build
```

Бинарник платформозависим: для каждой ОС/архитектуры его нужно собирать на соответствующей машине.

## Tauri Android

```bash
bun run tauri android init
bun run tauri android dev
bun run tauri android build
```

- `src-tauri/tauri.android.conf.json` переопределяет `devUrl`/`frontendDist` на `http://10.0.2.2:3000` (host-машина из Android-эмулятора).
- Для реального устройства замените на LAN-IP, для release — на HTTPS-URL развёрнутого Bun-сервера.
- Android-приложение не содержит сервер: оно открывает внешний URL. Это осознанное ограничение, а не незавершённая часть.

## Структура

```text
app/
  server.ts            Hono-сервер + /api/health (Bun-адаптер)
  routes.ts            flatRoutes() — файловый роутинг
  routes/_index.tsx    обзор стека, SSR-статус, health БД
  routes/notes.tsx     loader/action + PostgreSQL
  db.server.ts         postgres.js, только серверный модуль
  root.tsx, app.css
db/
  schema.sql, seed.sql
scripts/
  create.ts            скаффолдер create-rr-bun-tauri
  migrate.ts           миграция схемы при старте контейнера
  db-setup.ts          применение схемы/сида локально
  build-sidecar.ts     Bun --compile для Tauri
.github/
  workflows/deploy.yml sky-deploy: build image → upload → Coolify
Dockerfile             production-образ Bun SSR
src-tauri/
  src/lib.rs           sidecar lifecycle, навигация webview
  tauri.conf.json      desktop-конфиг
  tauri.android.conf.json
```

## Что реально проверено

- `bun install`, `bun run typecheck`, `bun run build`.
- Dev `bun run dev`: `/api/health` → `bun 1.4.5`, `/` и `/notes` отвечают 200.
- Production `bun run start` + временный PostgreSQL 18.6: `/api/health` показывает `db.status = "connected"`; `/notes` отдаёт строки из БД прямо в SSR-HTML; POST в action возвращает `302 → /notes` и запись появляется в выдаче.
- Скомпилированный Bun-sidecar запущен из layout `resource/build/client`, SSR и ассеты работают.
- `cargo check` и `bun run tauri build --no-bundle` (release-бинарник Tauri) проходят.
- `bun run tauri build --bundles appimage` собирает AppImage 175.58 MiB. В layout бандла проверены `usr/bin/rr-server` (sidecar) и `usr/lib/RR8 Bun Tauri/build/client` (resources).
- AppImage запущен с `DATABASE_URL`: sidecar поднялся на `127.0.0.1:3210`, `/api/health` вернул `bun 1.4.5` и `PostgreSQL 18.6 connected`, SSR-страница с БД отрендерилась в окне Tauri; POST в action через упакованный backend вернул `302` и сохранил запись. Закрытие окна завершило приложение и sidecar.
- `bun pm pack` собирает `create-rr-bun-tauri-0.1.0.tgz` (545 KiB, 47 файлов), включая `.github/workflows/deploy.yml`, `Dockerfile`, `src-tauri` и скаффолдер.
- Tarball установлен через `bun add`, затем `bunx create-rr-bun-tauri` сгенерировал проект: имя/identifier/заголовок подставлены, метаданные публикации удалены, `typecheck` и `build` проходят, сервер отвечает на `/api/health`.
- `bunx github:artemiy-top/react-tauri-boilerplate#master /tmp/gh-scaffold --no-install --no-git` проверен на публичном репозитории: сгенерирован проект, подставлены `name`/`identifier`, скопированы `.github/workflows/deploy.yml`, `Dockerfile`, `src-tauri`, README из `README.template.md`.
- `docker build` собирает production-образ 470 MiB. Без `DATABASE_URL` приложение работает; с временным PostgreSQL `scripts/migrate.ts` создаёт схему, `/api/health` показывает `connected`, POST в action сохраняет запись.

Не проверено в этом окружении:

- Android-сборка: отсутствуют JDK, Android SDK и NDK. Конфиг и команды готовы, но APK здесь не собирался.
- Запуск desktop-бандла из GUI-лаунчера без переменных окружения: `DATABASE_URL` передавался в процесс AppImage явно.
- Реальный прогон `.github/workflows/deploy.yml` в GitHub Actions: нет удалённого репозитория и ключа `DEPLOY_KEY`. YAML разобран, Docker-шаги и health-проверка воспроизведены локально.

## Дальше

- Drizzle/миграции вместо голого SQL.
- Аутентификация и типизированный load context через `createHonoServer({ getLoadContext })`.
- CI-матрица сборки sidecar под linux/macos/windows.
- Android release-конфиг через отдельный `--config` с реальным HTTPS-URL.
- Опциональный workflow для GHCR + прямого Coolify webhook (сейчас основной путь — sky-deploy).

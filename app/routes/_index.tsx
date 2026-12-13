import { Link } from "react-router";

import type { Route } from "./+types/_index";
import { checkDb, errorMessage } from "../db.server";

export function meta() {
  return [
    { title: "React Router 8 + Bun + Hono + PostgreSQL" },
    {
      name: "description",
      content:
        "SSR-пример: React Router framework mode, Bun, Hono, PostgreSQL, file-based routing и Tauri.",
    },
  ];
}

export async function loader() {
  const runtime =
    typeof Bun !== "undefined"
      ? `Bun ${Bun.version}`
      : `Node ${process.version} (dev)`;

  let db;
  try {
    db = await checkDb();
  } catch (error) {
    db = { status: "error" as const, message: errorMessage(error) };
  }

  return {
    runtime,
    db,
    nodeEnv: process.env.NODE_ENV ?? "development",
    pid: process.pid,
  };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { runtime, db, nodeEnv, pid } = loaderData;

  return (
    <main className="container">
      <header className="hero">
        <h1>React Router 8 + Bun + Hono + PostgreSQL</h1>
        <p>
          Framework mode с SSR, файловым роутингом и Hono-сервером. Этот же проект
          упаковывается в Tauri для desktop, а Android-шелл указывает на
          задеплоенный сервер.
        </p>
      </header>

      <nav className="nav">
        <Link to="/">Обзор</Link>
        <Link to="/notes">PostgreSQL demo</Link>
        <a href="/api/health">/api/health (Hono)</a>
      </nav>

      <section className="grid" aria-label="Состояние стека">
        <article className="card">
          <h2>Runtime</h2>
          <p className="status ok">{runtime}</p>
        </article>

        <article className="card">
          <h2>SSR</h2>
          <p className="status ok">включён</p>
          <p className="mono">NODE_ENV={nodeEnv}</p>
        </article>

        <article className="card">
          <h2>PostgreSQL</h2>
          {db.status === "connected" ? (
            <>
              <p className="status ok">подключено · {db.latencyMs} ms</p>
              <p className="mono">{db.version}</p>
            </>
          ) : null}
          {db.status === "unconfigured" ? (
            <>
              <p className="status warn">DATABASE_URL не задан</p>
              <p className="mono">работает без БД</p>
            </>
          ) : null}
          {db.status === "error" ? (
            <>
              <p className="status bad">ошибка подключения</p>
              <p className="mono">{db.message}</p>
            </>
          ) : null}
        </article>

        <article className="card">
          <h2>Роутинг</h2>
          <p className="status ok">файловый</p>
          <p className="mono">app/routes/*.tsx</p>
        </article>

        <article className="card">
          <h2>Процесс</h2>
          <p className="mono">pid {pid}</p>
          <p className="mono">ssr: true</p>
        </article>
      </section>

      <section className="section">
        <h2>Как это собрано</h2>
        <div className="grid">
          <article className="card">
            <h2>Сервер</h2>
            <p>
              <span className="mono">react-router-hono-server/bun</span> — один
              entry (<span className="mono">app/server.ts</span>) для dev и
              production. Прод: <span className="mono">Bun.serve</span>.
            </p>
          </article>
          <article className="card">
            <h2>Данные</h2>
            <p>
              <span className="mono">postgres</span> (postgres.js) + SQL-схема в{" "}
              <span className="mono">db/schema.sql</span>. Путь к БД — переменная
              окружения <span className="mono">DATABASE_URL</span>.
            </p>
          </article>
          <article className="card">
            <h2>Tauri</h2>
            <p>
              Desktop: sidecar с скомпилированным Bun-сервером. Android: webview
              на внешний URL (sidecar на mobile не поддерживается).
            </p>
          </article>
        </div>
      </section>
    </main>
  );
}

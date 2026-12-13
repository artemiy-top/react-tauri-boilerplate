import { Form, redirect, useActionData, useNavigation } from "react-router";

import type { Route } from "./+types/notes";
import { createNote, errorMessage, listNotes } from "../db.server";

export function meta() {
  return [{ title: "PostgreSQL demo — React Router + Bun" }];
}

export async function loader() {
  try {
    return { notes: await listNotes(), error: null };
  } catch (error) {
    return { notes: [], error: errorMessage(error) };
  }
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();

  if (!title) {
    return { error: "Заголовок обязателен" };
  }

  try {
    await createNote(title, body);
    return redirect("/notes");
  } catch (error) {
    return { error: errorMessage(error) };
  }
}

function formatDate(value: Date) {
  return `${value.toISOString().slice(0, 16).replace("T", " ")} UTC`;
}

export default function Notes({ loaderData }: Route.ComponentProps) {
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const busy = navigation.state !== "idle";
  const { notes, error } = loaderData;

  return (
    <main className="container">
      <header className="hero">
        <h1>PostgreSQL demo</h1>
        <p>
          Loader читает строки, action пишет их в таблицу{" "}
          <span className="mono">notes</span>. Оба выполняются на сервере Bun.
        </p>
      </header>

      <nav className="nav">
        <a href="/">← Обзор</a>
        <a href="/api/health">/api/health</a>
      </nav>

      {error ? (
        <div className="notice">
          <strong>База данных недоступна:</strong> {error}
          <br />
          Задайте <code>DATABASE_URL</code> и выполните{" "}
          <code>bun run db:setup</code>. Поднять локальный Postgres:{" "}
          <code>docker compose up -d db</code>.
        </div>
      ) : null}

      <section className="section">
        <h2>Новая запись</h2>
        <Form method="post" className="form">
          <label>
            Заголовок
            <input name="title" required maxLength={200} autoComplete="off" />
          </label>
          <label>
            Текст
            <textarea name="body" maxLength={4000} />
          </label>
          <button type="submit" disabled={busy || error !== null}>
            {busy ? "Сохраняю…" : "Добавить"}
          </button>
          {actionData?.error ? (
            <p className="status bad">{actionData.error}</p>
          ) : null}
        </Form>
      </section>

      <section className="section">
        <h2>Записи ({notes.length})</h2>
        {notes.length === 0 ? (
          <p className="notice">Пока пусто.</p>
        ) : (
          <div className="notes">
            {notes.map((note) => (
              <article className="note" key={note.id}>
                <h3>{note.title}</h3>
                <time dateTime={new Date(note.created_at).toISOString()}>
                  {formatDate(new Date(note.created_at))}
                </time>
                {note.body ? <p>{note.body}</p> : null}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

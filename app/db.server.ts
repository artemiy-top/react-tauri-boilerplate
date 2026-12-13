import postgres from "postgres";

const databaseUrl = process.env.DATABASE_URL;

export const sql = databaseUrl
  ? postgres(databaseUrl, {
      max: 5,
      idle_timeout: 20,
      connect_timeout: 5,
      onnotice: () => {},
    })
  : null;

export type DbHealth =
  | { status: "unconfigured" }
  | { status: "connected"; version: string; latencyMs: number }
  | { status: "error"; message: string };

export type Note = {
  id: number;
  title: string;
  body: string;
  created_at: Date;
};

export async function checkDb(): Promise<DbHealth> {
  if (!sql) {
    return { status: "unconfigured" };
  }

  const startedAt = performance.now();
  try {
    const [row] = await sql<{ version: string }[]>`select version()`;
    return {
      status: "connected",
      version: row.version.split(",")[0],
      latencyMs: Math.round(performance.now() - startedAt),
    };
  } catch (error) {
    return { status: "error", message: errorMessage(error) };
  }
}

export async function listNotes(): Promise<Note[]> {
  if (!sql) {
    throw new Error("DATABASE_URL не задан");
  }
  return sql<Note[]>`
    select id, title, body, created_at
    from notes
    order by id desc
    limit 50
  `;
}

export async function createNote(title: string, body: string): Promise<Note> {
  if (!sql) {
    throw new Error("DATABASE_URL не задан");
  }
  const [note] = await sql<Note[]>`
    insert into notes (title, body)
    values (${title}, ${body})
    returning id, title, body, created_at
  `;
  return note;
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

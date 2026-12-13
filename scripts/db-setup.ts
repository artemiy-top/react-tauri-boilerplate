import { readFile } from "node:fs/promises";
import postgres from "postgres";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error("DATABASE_URL не задан. Пример: .env.example");
  process.exit(1);
}

const schemaUrl = new URL("../db/schema.sql", import.meta.url);
const seedUrl = new URL("../db/seed.sql", import.meta.url);

const sql = postgres(databaseUrl, { max: 1 });

try {
  await sql.unsafe(await readFile(schemaUrl, "utf8"));

  const [row] = await sql<{ count: number }[]>`
    select count(*)::int as count from notes
  `;

  if (row.count === 0) {
    await sql.unsafe(await readFile(seedUrl, "utf8"));
    console.log("Схема создана, добавлены демо-записи.");
  } else {
    console.log(`Схема в порядке, записей в notes: ${row.count}.`);
  }
} catch (error) {
  console.error("Не удалось инициализировать БД:", error);
  process.exitCode = 1;
} finally {
  await sql.end();
}

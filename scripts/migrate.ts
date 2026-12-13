import { readFile } from "node:fs/promises";
import postgres from "postgres";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.log("[migrate] DATABASE_URL не задан — миграции пропущены.");
  process.exit(0);
}

const schema = await readFile(new URL("../db/schema.sql", import.meta.url), "utf8");
const sql = postgres(databaseUrl, { max: 1, connect_timeout: 5 });

try {
  for (let attempt = 1; ; attempt++) {
    try {
      await sql.unsafe(schema);
      console.log("[migrate] схема применена.");
      break;
    } catch (error) {
      if (attempt >= 30) throw error;
      console.warn(
        `[migrate] попытка ${attempt}/30 не удалась: ${
          error instanceof Error ? error.message : String(error)
        }. Повтор через 2 с.`,
      );
      await Bun.sleep(2000);
    }
  }
} finally {
  await sql.end();
}

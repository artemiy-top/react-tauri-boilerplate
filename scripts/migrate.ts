import { SQL } from 'bun';

const databaseUrl = Bun.env.DATABASE_URL ?? null;

if (databaseUrl === null) {
	console.log('[migrate] DATABASE_URL не задан — миграции пропущены.');
	process.exit(0);
}

const schema = await Bun.file(new URL('../db/schema.sql', import.meta.url)).text();
const database = new SQL(databaseUrl);

try {
	for (let attempt = 1; ; attempt++) {
		try {
			await database.unsafe(schema);
			console.log('[migrate] схема применена.');
			break;
		} catch (error) {
			if (attempt >= 30) {
				throw error;
			}
			console.warn(
				`[migrate] попытка ${attempt}/30 не удалась: ${
					error instanceof Error ? error.message : String(error)
				}. Повтор через 2 с.`,
			);
			await Bun.sleep(2000);
		}
	}
} finally {
	await database.close();
}
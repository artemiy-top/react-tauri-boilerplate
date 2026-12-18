import { SQL } from 'bun';
import { migrateDatabase } from './migrate';

const databaseUrl = Bun.env.DATABASE_URL ?? null;

if (databaseUrl === null) {
	console.error('DATABASE_URL не задан. Пример: .env.example');
	process.exit(1);
}

const seed = await Bun.file(new URL('../db/seed.sql', import.meta.url)).text();
const database = new SQL(databaseUrl);

try {
	await migrateDatabase(databaseUrl);

	const [row] = await database<{ count: number }[]>`
		SELECT count(*)::int AS count FROM notes
	`;

	if (row.count === 0) {
		await database.unsafe(seed);
		console.log('Миграции применены, добавлены демо-записи.');
	} else {
		console.log(`Миграции применены, записей в notes: ${row.count}.`);
	}
} finally {
	await database.close();
}

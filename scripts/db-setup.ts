import { SQL } from 'bun';

const databaseUrl = Bun.env.DATABASE_URL ?? null;

if (databaseUrl === null) {
	console.error('DATABASE_URL не задан. Пример: .env.example');
	process.exit(1);
}

const schema = await Bun.file(new URL('../db/schema.sql', import.meta.url)).text();
const seed = await Bun.file(new URL('../db/seed.sql', import.meta.url)).text();
const database = new SQL(databaseUrl);

try {
	await database.unsafe(schema);

	const [row] = await database<{ count: number }[]>`
		SELECT count(*)::int AS count FROM notes
	`;

	if (row.count === 0) {
		await database.unsafe(seed);
		console.log('Схема создана, добавлены демо-записи.');
	} else {
		console.log(`Схема в порядке, записей в notes: ${row.count}.`);
	}
} finally {
	await database.close();
}
import { mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { SQL } from 'bun';
import {
	columnDefinition,
	liveSchema,
	quoteIdent,
	readSchema,
	type Constraint,
	type TableModel,
} from './db-schema';
import { waitForConnection } from './migrate';

const constraintOrder: Record<string, number> = {
	p: 0,
	u: 1,
	c: 2,
	f: 3,
};

let outputPath = 'db/dump.sql';
let toStdout = false;
const args = process.argv.slice(2);
for (let index = 0; index < args.length; index++) {
	const arg = args[index];
	if (arg === '--output' || arg === '-o') {
		outputPath = args[++index] ?? '';
		if (outputPath.length === 0) {
			console.error('[db-dump] --output требует путь к файлу.');
			process.exit(1);
		}
	} else if (arg === '--stdout') {
		toStdout = true;
	} else if (arg === '--help' || arg === '-h') {
		console.log(
			'Использование: bun scripts/db-dump.ts [--output db/dump.sql] [--stdout]',
		);
		process.exit(0);
	} else {
		console.error(`[db-dump] неизвестный аргумент: ${arg}`);
		process.exit(1);
	}
}

const databaseUrl = Bun.env.DATABASE_URL ?? null;
if (databaseUrl === null) {
	console.error('DATABASE_URL не задан. Пример: .env.example');
	process.exit(1);
}

function renderTable(table: TableModel): string {
	const columns = [...table.columns.values()].map(
		(column) => `\t${columnDefinition(column)}`,
	);
	return `CREATE TABLE ${quoteIdent(table.name)} (\n${columns.join(',\n')}\n);`;
}

const database = new SQL(databaseUrl);

try {
	await waitForConnection(database);

	const schema = await readSchema(database, liveSchema);
	const tableStatements: string[] = [];
	const constraints: Array<{ tableName: string; constraint: Constraint }> = [];
	const indexStatements: string[] = [];

	for (const table of schema.values()) {
		tableStatements.push(renderTable(table));
		for (const constraint of table.constraints.values()) {
			constraints.push({ tableName: table.name, constraint });
		}
		for (const index of table.indexes.values()) {
			indexStatements.push(`${index.definition};`);
		}
	}

	constraints.sort(
		(left, right) =>
			constraintOrder[left.constraint.kind] - constraintOrder[right.constraint.kind],
	);
	const constraintStatements = constraints.map(
		({ tableName, constraint }) =>
			`ALTER TABLE ${quoteIdent(tableName)} ADD CONSTRAINT ${quoteIdent(constraint.name)} ${constraint.definition};`,
	);

	const lines = [
		'-- Сгенерировано: scripts/db-dump.ts (только схема public, без данных)',
		`-- Таблиц: ${schema.size}`,
		'',
		...tableStatements,
		...(constraintStatements.length > 0 ? ['', ...constraintStatements] : []),
		...(indexStatements.length > 0 ? ['', ...indexStatements] : []),
		'',
	];
	const content = lines.join('\n');

	if (toStdout) {
		console.log(content);
	} else {
		await mkdir(dirname(outputPath), { recursive: true });
		await Bun.write(outputPath, content);
		console.log(`[db-dump] схема сохранена в ${outputPath}`);
	}
} catch (error) {
	console.error(`[db-dump] ошибка: ${error instanceof Error ? error.message : String(error)}`);
	process.exit(1);
} finally {
	await database.close();
}

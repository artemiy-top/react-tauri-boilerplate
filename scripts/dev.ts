#!/usr/bin/env bun

import { composeUpDatabase } from './dev-db';

if (!(await Bun.file('.env').exists()) && (await Bun.file('.env.example').exists())) {
	await Bun.write('.env', await Bun.file('.env.example').text());
	console.log('.env создан из .env.example.');
}

const databaseReady = await composeUpDatabase();

if (databaseReady && Bun.spawnSync(['bun', 'scripts/db-setup.ts'], { stdout: 'inherit' }).exitCode !== 0) {
	console.warn('db:setup не удался — приложение продолжит без БД.');
}

const server = Bun.spawn(['bun', 'run', 'dev:server'], {
	stdin: 'inherit',
	stdout: 'inherit',
	stderr: 'inherit',
});

const shutdown = () => {
	server.kill();
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

const exitCode = (await server.exited) ?? 0;
process.off('SIGINT', shutdown);
process.off('SIGTERM', shutdown);
process.exit(exitCode);
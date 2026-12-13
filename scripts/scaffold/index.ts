#!/usr/bin/env bun
import path from 'node:path';
import { parseArguments } from './scaffold_options';
import { fail } from './errors';
import { copyTemplate } from './template';
import { writeGeneratedFiles } from './transform';
import { prepareTarget } from './target';

const TEMPLATE_ROOT = path.resolve(import.meta.dir, '../..');

async function main(): Promise<void> {
	const options = parseArguments(Bun.argv.slice(2));
	const target = path.resolve(options.target);
	if (target === TEMPLATE_ROOT || target.startsWith(`${TEMPLATE_ROOT}${path.sep}`)) {
		fail('выберите каталог вне репозитория шаблона');
	}
	if (TEMPLATE_ROOT.startsWith(`${target}${path.sep}`)) {
		fail('выберите каталог вне репозитория шаблона');
	}

	const directoryName = path.basename(target);
	const requestedName = options.name?.trim() ?? null;
	const rawName = requestedName !== null && requestedName.length > 0 ? requestedName : directoryName;
	const slug = rawName
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
	if (slug.length === 0) {
		fail('не удалось получить имя проекта; укажите --name');
	}

	const titleFromSlug = slug
		.split('-')
		.filter((part) => part.length > 0)
		.map((part) => part[0].toUpperCase() + part.slice(1))
		.join(' ');
	const displayName = requestedName !== null && requestedName.length > 0 ? requestedName : titleFromSlug;
	const identifierSegment = /^[0-9]/.test(slug) ? `app-${slug}` : slug;
	const identifier = options.identifier?.trim() ?? `dev.example.${identifierSegment}`;
	if (!/^[A-Za-z0-9][A-Za-z0-9.-]*$/.test(identifier) || identifier.includes('..')) {
		fail(`некорректный --identifier: ${identifier}`);
	}

	await prepareTarget(target, options.force);
	await copyTemplate(TEMPLATE_ROOT, target);
	await writeGeneratedFiles({
		target,
		templateRoot: TEMPLATE_ROOT,
		slug,
		displayName,
		identifier,
	});

	if (options.git) {
		try {
			const gitProcess = Bun.spawn(['git', 'init', '-q'], {
				cwd: target,
				stdout: 'ignore',
				stderr: 'ignore',
			});
			await gitProcess.exited;
		} catch {
			console.warn('git не найден — пропускаю git init.');
		}
	}

	if (options.install) {
		console.log('\nУстанавливаю зависимости...');
		const installProcess = Bun.spawn(['bun', 'install'], {
			cwd: target,
			stdout: 'inherit',
			stderr: 'inherit',
		});
		const exitCode = await installProcess.exited;
		if (exitCode !== 0) {
			console.warn('\nЗависимости не установились. Запустите вручную: bun install');
		}
	}

	console.log(`
Готово: ${target}

  cd ${target}
${options.install ? '' : '  bun install\n'}  bun run dev
  bun run tauri dev

Деплой: добавьте секрет DEPLOY_KEY и запустите workflow "Deploy".
`);
}

main().catch((error) => {
	fail(error instanceof Error ? error.message : String(error));
});
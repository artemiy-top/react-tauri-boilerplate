import { fail } from './errors';

const manifest = await Bun.file(new URL('../../package.json', import.meta.url)).json() as { version: string };
export const VERSION = manifest.version;

export type ScaffoldOptions = {
	target: string;
	name?: string;
	identifier?: string;
	install: boolean;
	git: boolean;
	force: boolean;
};

export function parseArguments(argv: string[]): ScaffoldOptions {
	const positional: string[] = [];
	const extras: { name?: string; identifier?: string } = {};
	let install = true;
	let git = true;
	let force = false;

	for (let index = 0; index < argv.length; index++) {
		const argument = argv[index];
		if (argument === '-h' || argument === '--help') {
			printHelp();
			process.exit(0);
		}
		if (argument === '-v' || argument === '--version') {
			console.log(VERSION);
			process.exit(0);
		}
		if (argument === '--no-install') {
			install = false;
			continue;
		}
		if (argument === '--no-git') {
			git = false;
			continue;
		}
		if (argument === '-f' || argument === '--force') {
			force = true;
			continue;
		}
		if (argument === '--name') {
			extras.name = readRequiredValue(argv, ++index, argument);
			continue;
		}
		if (argument.startsWith('--name=')) {
			const value = argument.slice('--name='.length);
			if (value.length === 0) {
				fail('--name требует значение');
			}
			extras.name = value;
			continue;
		}
		if (argument === '--identifier') {
			extras.identifier = readRequiredValue(argv, ++index, argument);
			continue;
		}
		if (argument.startsWith('--identifier=')) {
			const value = argument.slice('--identifier='.length);
			if (value.length === 0) {
				fail('--identifier требует значение');
			}
			extras.identifier = value;
			continue;
		}
		if (argument.startsWith('-')) {
			fail(`неизвестная опция ${argument}`);
		}
		positional.push(argument);
	}

	if (positional.length === 0) {
		printHelp();
		fail('укажите каталог проекта');
	}
	if (positional.length > 1) {
		fail('нужен только один каталог назначения');
	}
	if (positional[0].length === 0) {
		fail('каталог проекта не может быть пустым');
	}

	return {
		target: positional[0],
		install,
		git,
		force,
		...extras,
	};
}

function readRequiredValue(argv: string[], index: number, flag: string): string {
	if (index >= argv.length || argv[index].length === 0) {
		fail(`${flag} требует значение`);
	}
	return argv[index];
}

function printHelp() {
	console.log(`create-rr-bun-tauri ${VERSION}

Создаёт проект Bun + React Router 8 + Hono + PostgreSQL + Tauri.

Использование:
  bunx create-rr-bun-tauri [directory] [options]
  bun create rr-bun-tauri [directory] [options]

Опции:
  --name <name>          Человеческое имя проекта и Tauri productName
  --identifier <id>      Tauri identifier (по умолчанию dev.example.<slug>)
  --no-install           Не запускать bun install
  --no-git               Не запускать git init
  -f, --force            Писать в непустой каталог
  -h, --help             Эта справка
  -v, --version          Версия
`);
}
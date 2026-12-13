import path from 'node:path';
import { DOCKERIGNORE, ENV_EXAMPLE, GITIGNORE, TAURI_GITIGNORE } from './content';

type PackageManifest = {
	name?: string;
	private?: boolean;
	description?: string;
	bin?: Record<string, string>;
	files?: string[];
	publishConfig?: Record<string, string>;
	scripts?: Record<string, string>;
	repository?: {
		type: string;
		url: string;
	};
	homepage?: string;
	bugs?: {
		url: string;
	};
};

type TauriWindow = {
	title?: string;
};

type TauriConfig = {
	productName?: string;
	identifier?: string;
	app?: {
		windows?: TauriWindow[];
	};
};

type GeneratedFilesOptions = {
	target: string;
	templateRoot: string;
	slug: string;
	displayName: string;
	identifier: string;
};

export async function writeGeneratedFiles(options: GeneratedFilesOptions): Promise<void> {
	const { target, templateRoot, slug, displayName, identifier } = options;

	const packageManifest = JSON.parse(
		await Bun.file(path.join(target, 'package.json')).text(),
	) as PackageManifest;
	packageManifest.name = slug;
	packageManifest.private = true;
	packageManifest.description = `${displayName}: Bun + React Router + Hono + PostgreSQL + Tauri`;
	delete packageManifest.bin;
	delete packageManifest.files;
	delete packageManifest.publishConfig;
	delete packageManifest.repository;
	delete packageManifest.homepage;
	delete packageManifest.bugs;
	const scripts = packageManifest.scripts ?? null;
	if (scripts !== null) {
		delete scripts.scaffold;
	}
	await Bun.write(path.join(target, 'package.json'), JSON.stringify(packageManifest, null, '\t'));

	const tauriConfig = JSON.parse(
		await Bun.file(path.join(target, 'src-tauri', 'tauri.conf.json')).text(),
	) as TauriConfig;
	tauriConfig.productName = displayName;
	tauriConfig.identifier = identifier;
	const firstWindow = tauriConfig.app?.windows?.[0] ?? null;
	if (firstWindow !== null) {
		firstWindow.title = displayName;
	}
	await Bun.write(path.join(target, 'src-tauri', 'tauri.conf.json'), JSON.stringify(tauriConfig, null, '\t'));

	const readme = await Bun.file(path.join(templateRoot, 'README.template.md')).text();
	await Bun.write(
		path.join(target, 'README.md'),
		readme.replace(/^# .+$/m, `# ${displayName}`).trimEnd(),
	);

	await Bun.write(path.join(target, '.gitignore'), GITIGNORE);
	await Bun.write(path.join(target, '.env.example'), ENV_EXAMPLE);
	await Bun.write(path.join(target, '.dockerignore'), DOCKERIGNORE);
	await Bun.write(path.join(target, 'src-tauri', '.gitignore'), TAURI_GITIGNORE);
}
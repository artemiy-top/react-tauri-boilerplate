import { Glob } from 'bun';
import path from 'node:path';

const SKIPPED_TOP_LEVEL: Record<string, true> = {
	node_modules: true,
	build: true,
	'.react-router': true,
	'.git': true,
	'.bun-tag': true,
	packages: true,
	dist: true,
	coverage: true,
};
const SKIPPED_TAURI: Record<string, true> = {
	target: true,
	binaries: true,
	gen: true,
};

export async function copyTemplate(templateRoot: string, target: string): Promise<void> {
	const files = [...new Glob('**/*').scanSync({
		cwd: templateRoot,
		dot: true,
		onlyFiles: true,
	})];

	for (const relativePath of files) {
		if (isSkipped(relativePath)) {
			continue;
		}
		await Bun.write(path.join(target, relativePath), Bun.file(path.join(templateRoot, relativePath)));
	}
}

function isSkipped(relativePath: string): boolean {
	const segments = relativePath.split(/[\\/]/);
	const topLevel = segments[0];
	if (SKIPPED_TOP_LEVEL[topLevel] === true) {
		return true;
	}
	if (topLevel === 'scripts' && segments[1] === 'scaffold') {
		return true;
	}
	if (topLevel === 'src-tauri') {
		const section = segments[1] ?? null;
		if (section !== null && SKIPPED_TAURI[section] === true) {
			return true;
		}
	}
	if (relativePath.endsWith('.tgz')) {
		return true;
	}
	if (relativePath === '.env' || relativePath === '.env.local') {
		return true;
	}
	if (relativePath === 'README.md' || relativePath === 'README.template.md') {
		return true;
	}
	return false;
}
import { readdir, stat } from 'node:fs/promises';
import { fail } from './errors';

export async function prepareTarget(target: string, force: boolean): Promise<void> {
	try {
		const info = await stat(target);
		if (!info.isDirectory()) {
			fail(`${target} существует и это не каталог`);
		}
		const entries = await readdir(target);
		if (entries.length > 0 && !force) {
			fail(`${target} не пуст; используйте --force, чтобы перезаписать`);
		}
	} catch (error) {
		if (error instanceof Error && 'code' in error && String(error.code) === 'ENOENT') {
			return;
		}
		throw error;
	}
}
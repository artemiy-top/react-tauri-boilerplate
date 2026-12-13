import { mkdir } from 'node:fs/promises';

const serverEntry = './build/server/index.js';

if (!(await Bun.file(serverEntry).exists())) {
	console.error(`${serverEntry} не найден. Сначала выполните: bun run build`);
	process.exit(1);
}

const targetTriple = Bun.spawnSync(['rustc', '--print', 'host-tuple']).stdout.toString().trim();
if (targetTriple.length === 0) {
	console.error('Не удалось определить target triple через rustc.');
	process.exit(1);
}

const extension = process.platform === 'win32' ? '.exe' : '';
const outputDirectory = 'src-tauri/binaries';
const outputFile = `${outputDirectory}/rr-server-${targetTriple}${extension}`;

await mkdir(outputDirectory, { recursive: true });

const build = Bun.spawnSync(
	['bun', 'build', '--compile', '--target', 'bun', serverEntry, '--outfile', outputFile],
	{
		env: { ...process.env, NODE_ENV: 'production' },
		stdout: 'inherit',
		stderr: 'inherit',
	},
);

if (build.exitCode !== 0) {
	process.exit(build.exitCode);
}

console.log(`Sidecar собран: ${outputFile}`);
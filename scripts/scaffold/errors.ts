export function fail(message: string): never {
	console.error(`Ошибка: ${message}`);
	process.exit(1);
}
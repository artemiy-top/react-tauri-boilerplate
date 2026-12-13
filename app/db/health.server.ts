import { database } from '~/db/client.server';
import type { DbHealth } from '~/db/db_health';

export async function checkDatabase(): Promise<DbHealth> {
	if (database === null) {
		return { status: 'unconfigured' };
	}

	const startedAt = performance.now();
	try {
		const [row] = await database<{ version: string }[]>`SELECT version()`;
		return {
			status: 'connected',
			version: row.version.split(',')[0],
			latencyMs: Math.round(performance.now() - startedAt),
		};
	} catch (error) {
		return {
			status: 'error',
			message: error instanceof Error ? error.message : String(error),
		};
	}
}
export type DbHealth =
	| { status: 'unconfigured' }
	| { status: 'connected'; version: string; latencyMs: number }
	| { status: 'error'; message: string };
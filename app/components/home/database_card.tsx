import { InfoCard } from '~/components/info_card';
import type { DbHealth } from '~/db/db_health';

type DatabaseCardProps = {
	health: DbHealth;
};

export function DatabaseCard({ health }: DatabaseCardProps) {
	return <InfoCard title="PostgreSQL">
		{health.status === 'connected' ? <DatabaseConnected version={health.version} latencyMs={health.latencyMs} /> : null}
		{health.status === 'unconfigured' ? <DatabaseUnconfigured /> : null}
		{health.status === 'error' ? <DatabaseError message={health.message} /> : null}
	</InfoCard>;
}

type DatabaseConnectedProps = {
	version: string;
	latencyMs: number;
};

function DatabaseConnected({ version, latencyMs }: DatabaseConnectedProps) {
	return <>
		<p className="status ok">подключено · {latencyMs} ms</p>
		<p className="mono">{version}</p>
	</>;
}

function DatabaseUnconfigured() {
	return <>
		<p className="status warn">DATABASE_URL не задан</p>
		<p className="mono">работает без БД</p>
	</>;
}

type DatabaseErrorProps = {
	message: string;
};

function DatabaseError({ message }: DatabaseErrorProps) {
	return <>
		<p className="status bad">ошибка подключения</p>
		<p className="mono">{message}</p>
	</>;
}
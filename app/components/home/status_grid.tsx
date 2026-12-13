import { DatabaseCard } from '~/components/home/database_card';
import { InfoCard } from '~/components/info_card';
import type { DbHealth } from '~/db/db_health';

type StatusGridProps = {
	runtime: string;
	nodeEnvironment: string;
	health: DbHealth;
};

export function StatusGrid({ runtime, nodeEnvironment, health }: StatusGridProps) {
	return <section className="grid" aria-label="Состояние стека">
		<InfoCard title="Runtime">
			<p className="status ok">{runtime}</p>
		</InfoCard>
		<InfoCard title="SSR">
			<p className="status ok">включён</p>
			<p className="mono">NODE_ENV={nodeEnvironment}</p>
		</InfoCard>
		<DatabaseCard health={health} />
		<InfoCard title="Роутинг">
			<p className="status ok">файловый</p>
			<p className="mono">app/routes/*.tsx</p>
		</InfoCard>
		<InfoCard title="Сервер">
			<p className="mono">Bun.serve</p>
			<p className="mono">ssr: true</p>
		</InfoCard>
	</section>;
}
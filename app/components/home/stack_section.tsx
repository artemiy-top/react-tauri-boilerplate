import { InfoCard } from '~/components/info_card';

export function StackSection() {
	return <section className="section">
		<h2>Как это собрано</h2>
		<div className="grid">
			<InfoCard title="Сервер">
				<p><span className="mono">react-router-hono-server/bun</span> — один entry (<span className="mono">app/server.ts</span>) для dev и production. Прод: <span className="mono">Bun.serve</span>.</p>
			</InfoCard>
			<InfoCard title="Данные">
				<p><span className="mono">Bun.SQL</span> — нативный драйвер Bun + SQL-миграции в <span className="mono">db/migrations</span>. Путь к БД — переменная окружения <span className="mono">DATABASE_URL</span>.</p>
			</InfoCard>
			<InfoCard title="Tauri">
				<p>Desktop: sidecar с скомпилированным Bun-сервером. Android: webview на внешний URL (sidecar на mobile не поддерживается).</p>
			</InfoCard>
		</div>
	</section>;
}
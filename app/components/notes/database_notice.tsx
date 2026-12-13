type DatabaseNoticeProps = {
	error: string;
};

export function DatabaseNotice({ error }: DatabaseNoticeProps) {
	return <div className="notice">
		<strong>База данных недоступна:</strong> {error}
		<br />
		Задайте <code>DATABASE_URL</code> и выполните <code>bun run db:setup</code>. Поднять локальный Postgres: <code>docker compose up -d db</code>.
	</div>;
}
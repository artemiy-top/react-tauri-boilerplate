import { PageHeader } from '~/components/page_header';

export function NotesHeader() {
	return <PageHeader
		title="PostgreSQL demo"
		description="Loader читает строки, action пишет их в таблицу notes. Оба выполняются на сервере Bun."
	/>;
}
import { PageHeader } from '~/components/page_header';

export function HomeHeader() {
	return <PageHeader
		title="React Router 8 + Bun + Hono + PostgreSQL"
		description="Framework mode с SSR, файловым роутингом и Hono-сервером. Этот же проект упаковывается в Tauri для desktop, а Android-шелл указывает на задеплоенный сервер."
	/>;
}
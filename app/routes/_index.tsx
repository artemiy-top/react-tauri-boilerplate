import { HomeHeader } from '~/components/home/home_header';
import { HomeNavigation } from '~/components/home/home_navigation';
import { StackSection } from '~/components/home/stack_section';
import { StatusGrid } from '~/components/home/status_grid';
import { checkDatabase } from '~/db/health.server';
import type { Route } from './+types/_index';

export function meta() {
	return [
		{ title: 'React Router 8 + Bun + Hono + PostgreSQL' },
		{
			name: 'description',
			content: 'SSR-пример: React Router framework mode, Bun, Hono, PostgreSQL, file-based routing и Tauri.',
		},
	];
}

export async function loader() {
	return {
		runtime: `Bun ${Bun.version}`,
		health: await checkDatabase(),
		nodeEnvironment: Bun.env.NODE_ENV ?? 'development',
	};
}

export default function Home({ loaderData }: Route.ComponentProps) {
	const { runtime, health, nodeEnvironment } = loaderData;
	return <main className="container">
		<HomeHeader />
		<HomeNavigation />
		<StatusGrid runtime={runtime} nodeEnvironment={nodeEnvironment} health={health} />
		<StackSection />
	</main>;
}
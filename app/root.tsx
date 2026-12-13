import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router';
import type { ReactNode } from 'react';
import type { Route } from './+types/root';
import { ErrorPage } from '~/components/error_page';
import './app.css';

export function Layout({ children }: { children: ReactNode }) {
	return <html lang="ru">
		<head>
			<meta charSet="utf-8" />
			<meta name="viewport" content="width=device-width, initial-scale=1" />
			<Meta />
			<Links />
		</head>
		<body>
			{children}
			<ScrollRestoration />
			<Scripts />
		</body>
	</html>;
}

export default function App() {
	return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
	if (isRouteErrorResponse(error)) {
		const message = error.status === 404 ? '404' : `Ошибка ${error.status}`;
		const details = error.status === 404
			? 'Страница не найдена.'
			: error.statusText.length > 0 ? error.statusText : 'Неожиданная ошибка.';
		return <ErrorPage message={message} details={details} stack={null} />;
	}

	if (import.meta.env.DEV && error instanceof Error) {
		return <ErrorPage message="Ошибка" details={error.message} stack={error.stack ?? null} />;
	}

	return <ErrorPage message="Ошибка" details="Неожиданная ошибка." stack={null} />;
}
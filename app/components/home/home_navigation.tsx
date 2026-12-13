import { Link } from 'react-router';

export function HomeNavigation() {
	return <nav className="nav">
		<Link to="/">Обзор</Link>
		<Link to="/notes">PostgreSQL demo</Link>
		<a href="/api/health">/api/health (Hono)</a>
	</nav>;
}
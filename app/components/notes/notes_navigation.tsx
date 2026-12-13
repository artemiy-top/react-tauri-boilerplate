import { Link } from 'react-router';

export function NotesNavigation() {
	return <nav className="nav">
		<Link to="/">← Обзор</Link>
		<a href="/api/health">/api/health</a>
	</nav>;
}
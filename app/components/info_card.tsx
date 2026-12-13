import type { ReactNode } from 'react';

type InfoCardProps = {
	title: string;
	children: ReactNode;
};

export function InfoCard({ title, children }: InfoCardProps) {
	return <article className="card">
		<h2>{title}</h2>
		{children}
	</article>;
}
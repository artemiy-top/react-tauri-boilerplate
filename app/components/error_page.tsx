type ErrorPageProps = {
	message: string;
	details: string;
	stack: string | null;
};

export function ErrorPage({ message, details, stack }: ErrorPageProps) {
	return <main className="container">
		<h1>{message}</h1>
		<p>{details}</p>
		{stack === null ? null : <pre>
			<code>{stack}</code>
		</pre>}
	</main>;
}
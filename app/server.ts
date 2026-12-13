import { createHonoServer } from 'react-router-hono-server/bun';
import { checkDatabase } from './db/health.server';

export default await createHonoServer({
	configure(app) {
		app.get('/api/health', async (context) => {
			return context.json({
				ok: true,
				service: 'react-router-bun-tauri',
				runtime: `bun ${Bun.version}`,
				db: await checkDatabase(),
			});
		});
	},
});
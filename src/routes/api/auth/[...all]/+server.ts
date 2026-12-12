import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getAuth } from '#lib/server/auth';
import { isDbConnected } from '#lib/server/content';

const unavailableResponse = (dbConnected: boolean) =>
	dbConnected
		? json(
				{
					error: 'auth_not_configured',
					message:
						'Sign-in is not configured yet. Set BETTER_AUTH_SECRET (32+ characters), ADMIN_EMAIL and ADMIN_PASSWORD, then run bun run seed to create the owner account. In production, BETTER_AUTH_URL must be an https:// URL.'
				},
				{ status: 503 }
			)
		: json(
				{
					error: 'database_not_connected',
					message:
						'Auth is unavailable until DATABASE_URL is connected. The public site is serving seed content.'
				},
				{ status: 503 }
			);

export const GET: RequestHandler = async ({ request }) => {
	const auth = await getAuth();
	if (!auth) return unavailableResponse(await isDbConnected());
	return auth.handler(request);
};

export const POST: RequestHandler = async ({ request }) => {
	const auth = await getAuth();
	if (!auth) return unavailableResponse(await isDbConnected());
	return auth.handler(request);
};

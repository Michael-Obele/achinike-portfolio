import { building } from '$app/env';
import { svelteKitHandler } from 'better-auth/svelte-kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { getAuth } from '#lib/server/auth';

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.session = null;

	const auth = await getAuth();
	if (!auth) {
		// Seed mode: no auth. The /api/auth route answers 503 JSON.
		return resolve(event);
	}

	try {
		const session = await auth.api.getSession({
			headers: event.request.headers
		});
		if (session) {
			event.locals.session = {
				user: {
					id: session.user.id,
					email: session.user.email,
					name: session.user.name
				},
				session: {
					id: session.session.id,
					userId: session.session.userId
				}
			};
		}
	} catch {
		event.locals.session = null;
	}

	return svelteKitHandler({ auth, event, resolve, building });
};

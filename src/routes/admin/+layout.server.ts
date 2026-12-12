import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import { getAllContent, isDbConnected } from '#lib/server/content';

export const load: LayoutServerLoad = async ({ locals }) => {
	// Unconditional: /admin (including unpublished rows) always needs
	// the owner session. Seed mode simply has no session to give.
	if (!locals.session) {
		redirect(302, '/login?next=/admin');
	}

	const all = await getAllContent();
	return { session: locals.session, dbConnected: await isDbConnected(), source: all.source };
};

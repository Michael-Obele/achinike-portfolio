import type { PageServerLoad } from './$types';
import { getAllContent } from '#lib/server/content';

export const load: PageServerLoad = async () => {
	return getAllContent();
};

import type { LayoutServerLoad } from './$types';
import { getSiteContent } from '#lib/server/content';

export const load: LayoutServerLoad = async () => {
	const site = await getSiteContent();
	return { site };
};

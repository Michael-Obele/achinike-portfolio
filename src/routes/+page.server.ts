import type { PageServerLoad } from './$types';

// Content loads once in the root layout (header, footer, page share
// one snapshot instead of two reads per request).
export const load: PageServerLoad = async ({ parent }) => {
	const { site } = await parent();
	return site;
};

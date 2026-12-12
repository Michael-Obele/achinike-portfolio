import { query } from '$app/server';
import { getSiteContent as loadSiteContent } from '#lib/server/content';

/** Public site content (published rows, seed fallback). Safe to call anywhere. */
export const getSiteContent = query(async () => {
	return loadSiteContent();
});

import type { PageServerLoad } from './$types';
import { isDbConnected } from '#lib/server/content';
import { isAuthMisconfigured } from '#lib/server/auth';
import { getDb } from '#lib/server/db/index';
import { user } from '#lib/server/db/schema';

export const load: PageServerLoad = async () => {
	const dbConnected = await isDbConnected();
	const authConfigured = dbConnected && !(await isAuthMisconfigured());
	let hasOwner = false;
	if (authConfigured) {
		try {
			const db = await getDb();
			const rows = await db.select({ id: user.id }).from(user).limit(1);
			hasOwner = rows.length > 0;
		} catch {
			hasOwner = false;
		}
	}
	return { dbConnected, authConfigured, hasOwner };
};

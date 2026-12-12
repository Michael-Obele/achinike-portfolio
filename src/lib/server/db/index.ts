import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';
import { getDatabaseUrl } from '../env';

// The fallback URL is never queried: callers only touch the database
// when isDbConnected() passes. It exists so client creation never
// throws in seed mode (no DATABASE_URL).
const FALLBACK_URL =
	'postgresql://user:password@ep-example.aws.neon.tech/dbname?sslmode=require';

function createDb(url: string) {
	return drizzle(neon(url), { schema });
}

let cachedDb: ReturnType<typeof createDb> | null = null;

/** Lazy singleton: the URL is resolved at first use, not at import time. */
export async function getDb() {
	if (cachedDb) return cachedDb;
	const url = await getDatabaseUrl();
	cachedDb = createDb(url || FALLBACK_URL);
	return cachedDb;
}

import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import type { RequestEvent } from '@sveltejs/kit';
import { getDb } from './db/index';
import * as schema from './db/schema';
import { isDbConnected } from './content';
import { getEnvVar } from './env';

async function createAuth(getRequestEvent: () => RequestEvent) {
	const db = await getDb();
	const secret = (await getEnvVar('BETTER_AUTH_SECRET')) as string;
	const baseURL = (await getEnvVar('BETTER_AUTH_URL')) || 'http://localhost:5173';
	return betterAuth({
		database: drizzleAdapter(db, {
			provider: 'pg',
			schema
		}),
		emailAndPassword: {
			enabled: true,
			// One owner account only, created by scripts/seed.ts from
			// ADMIN_EMAIL / ADMIN_PASSWORD. Public sign-up is disabled.
			disableSignUp: true,
			minPasswordLength: 12
		},
		// No fallback secret: getAuth() refuses to build an auth instance
		// until a real secret is configured (see isAuthMisconfigured).
		secret,
		baseURL,
		plugins: [sveltekitCookies(getRequestEvent)],
		rateLimit: {
			customRules: {
				'/sign-in/email': { window: 60, max: 5 }
			}
		}
	});
}

type AuthInstance = Awaited<ReturnType<typeof createAuth>>;

let cached: AuthInstance | null = null;

const EXAMPLE_SECRETS = [
	'change-me-long-random-string',
	'change-me-long-random-string-from-env'
];

/**
 * Auth is misconfigured when the database is connected but no real
 * secret is set. Failing closed here (getAuth returns null, so the
 * auth routes answer 503 and every mutation answers 401) beats
 * signing sessions with a secret anyone can read in this repo.
 */
export async function isAuthMisconfigured(): Promise<boolean> {
	const secret = await getEnvVar('BETTER_AUTH_SECRET');
	if (!secret || secret.length < 32 || EXAMPLE_SECRETS.includes(secret)) return true;
	if (process.env.NODE_ENV === 'production') {
		const url = (await getEnvVar('BETTER_AUTH_URL')) ?? '';
		if (!url.startsWith('https://')) return true;
	}
	return false;
}

/**
 * Returns null when auth is unavailable (no database, or misconfigured
 * secret), so callers never touch auth. Async because $app/server
 * (getRequestEvent, needed by the SvelteKit cookie plugin) only exists
 * inside the SvelteKit runtime. Lazy-loading it keeps
 * scripts/seed.ts, which runs under plain Bun, importable.
 */
export async function getAuth(): Promise<AuthInstance | null> {
	if (!(await isDbConnected()) || (await isAuthMisconfigured())) return null;
	if (!cached) {
		const { getRequestEvent } = await import('$app/server');
		cached = await createAuth(getRequestEvent as () => RequestEvent);
	}
	return cached;
}

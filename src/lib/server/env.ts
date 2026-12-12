import {
	ADMIN_EMAIL,
	ADMIN_PASSWORD,
	BETTER_AUTH_SECRET,
	BETTER_AUTH_URL,
	DATABASE_URL
} from '$app/env/private';

// Values resolved by SvelteKit from .env (development) or the host
// environment (production), declared in src/env.ts. process.env is
// checked first so production hosts and plain Bun scripts that set
// variables directly keep working unchanged. PUBLIC_GITHUB_URL and
// PUBLIC_MEDIUM_URL are intentionally not declared here: nothing
// reads them through $app/env/private (the seed defaults in
// lib/server/seed.ts read process.env directly).
const kitValues: Record<string, string | undefined> = {
	DATABASE_URL,
	BETTER_AUTH_SECRET,
	BETTER_AUTH_URL,
	ADMIN_EMAIL,
	ADMIN_PASSWORD
};

export async function getEnvVar(name: string): Promise<string | undefined> {
	return process.env[name] ?? kitValues[name];
}

export async function getDatabaseUrl(): Promise<string> {
	return (await getEnvVar('DATABASE_URL')) ?? '';
}

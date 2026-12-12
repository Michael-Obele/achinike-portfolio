// Seed the database from src/lib/server/seed.ts and create the owner account.
// Run migrations first: bun run db:migrate
// In seed mode (no real DATABASE_URL) this only prints instructions.
//
// Self-contained on purpose: this script runs under plain Bun outside
// the SvelteKit runtime, so it reads process.env (Bun loads .env) and
// builds its own database client and auth instance instead of importing
// the server modules, which resolve env through $app/env/private.

import { neon } from '@neondatabase/serverless';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { eq, notInArray } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schemaTable from '../src/lib/server/db/schema';
import { profile, projects, skillGroups, user } from '../src/lib/server/db/schema';
import { seedProfile, seedProjects, seedSkillGroups } from '../src/lib/server/seed';

const databaseUrl = process.env.DATABASE_URL ?? '';
const dbConnected =
	databaseUrl.length > 0 &&
	!databaseUrl.includes('ep-example') &&
	!databaseUrl.includes('user:password');

function printSeedModeHelp() {
	console.log('Seed mode: DATABASE_URL is not connected, nothing was written.');
	console.log('');
	console.log('To seed the real database:');
	console.log('  1. Copy .env.example to .env and set a real Neon DATABASE_URL,');
	console.log('     BETTER_AUTH_SECRET, ADMIN_EMAIL and ADMIN_PASSWORD.');
	console.log('  2. bun run db:generate');
	console.log('  3. bun run db:migrate');
	console.log('  4. bun run seed');
}

async function main() {
	if (!dbConnected) {
		printSeedModeHelp();
		return;
	}

	const db = drizzle(neon(databaseUrl), { schema: schemaTable });
	const updatedAt = new Date();

	await db
		.insert(profile)
		.values({ ...seedProfile, updatedAt })
		.onConflictDoUpdate({
			target: profile.id,
			set: { ...seedProfile, updatedAt }
		});
	console.log('profile: 1 row upserted');

	for (const project of seedProjects) {
		const { id: _id, ...values } = project;
		await db
			.insert(projects)
			.values({ ...values, createdAt: updatedAt, updatedAt })
			.onConflictDoUpdate({
				target: projects.slug,
				set: { ...values, updatedAt }
			});
	}
	const projectCount = await db.select({ id: projects.id }).from(projects);
	console.log(`projects: ${projectCount.length} rows (5 seeded)`);

	// Two-phase replace: insert new skill groups first, delete stale
	// ones after, so a mid-seed failure never leaves the list empty.
	const insertedGroups = await db
		.insert(skillGroups)
		.values(seedSkillGroups.map(({ id: _id, ...group }) => group))
		.returning({ id: skillGroups.id });
	const insertedGroupIds = insertedGroups.map((row) => row.id);
	if (insertedGroupIds.length > 0) {
		await db.delete(skillGroups).where(notInArray(skillGroups.id, insertedGroupIds));
	}
	const skillCount = await db.select({ id: skillGroups.id }).from(skillGroups);
	console.log(`skillGroups: ${skillCount.length} rows (replaced)`);

	const email = (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase();
	const password = process.env.ADMIN_PASSWORD ?? '';
	const secret = process.env.BETTER_AUTH_SECRET ?? '';
	// A demo/example email is allowed locally (no mail is ever sent;
	// sign-up is disabled, so this account can only be created here).
	// Production must set its own ADMIN_EMAIL, ADMIN_PASSWORD and
	// BETTER_AUTH_SECRET; the password/secret guards below still
	// refuse weak values. Only a missing email blocks seeding.
	const emailMissing = email.length === 0;
	const passwordTooWeak =
		password.length < 12 || password === 'change-me-strong-password';
	const secretTooWeak =
		secret.length < 32 ||
		secret === 'change-me-long-random-string' ||
		secret === 'change-me-long-random-string-from-env';

	if (emailMissing || passwordTooWeak || secretTooWeak) {
		console.error(
			'owner account: skipped, exiting 1 (set ADMIN_EMAIL, an ADMIN_PASSWORD of 12+ characters and a BETTER_AUTH_SECRET of 32+ characters in .env, then re-run bun run seed)'
		);
		process.exit(1);
	} else {
		const [existingUser] = await db
			.select({ id: user.id })
			.from(user)
			.where(eq(user.email, email))
			.limit(1);
		if (existingUser) {
			console.log(`owner account: already exists for ${email} (password unchanged; delete the user row and re-run seed to reset it)`);
		} else {
			// Seed-only auth instance: sign-up enabled only in this
			// process so the owner can be created through the normal
			// sign-up path (which hashes the password). The server
			// instance keeps disableSignUp: true.
			const auth = betterAuth({
				database: drizzleAdapter(db, { provider: 'pg', schema: schemaTable }),
				emailAndPassword: { enabled: true, disableSignUp: false, minPasswordLength: 12 },
				secret,
				baseURL: process.env.BETTER_AUTH_URL || 'http://localhost:5173'
			});
			try {
				await auth.api.signUpEmail({ body: { email, password, name: seedProfile.name } });
				console.log(`owner account: created for ${email}`);
			} catch (err) {
				console.error('owner account: creation failed:', err);
				process.exit(1);
			}
		}
	}

	// Sanity read-back: counts the public site would serve.
	const [profileRow] = await db.select({ id: profile.id }).from(profile).limit(1);
	console.log(
		`done: profile=${profileRow ? 1 : 0} projects=${projectCount.length} skillGroups=${skillCount.length}`
	);
}

main().catch((err) => {
	console.error('seed failed:', err);
	process.exit(1);
});

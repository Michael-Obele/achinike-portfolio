import { error, invalid } from '@sveltejs/kit';
import { command, form, getRequestEvent } from '$app/server';
import { and, eq, ne, notInArray } from 'drizzle-orm';
import * as v from 'valibot';
import { getDb } from '#lib/server/db/index';
import { getEnvVar } from '#lib/server/env';
import { articles, profile, projects, skillGroups } from '#lib/server/db/schema';
import { isDbConnected } from '#lib/server/content';

const DB_NOT_CONNECTED =
	'Database not connected. Set a real DATABASE_URL (Neon) to save edits; the site is currently serving seed content.';

async function requireSession() {
	const { locals } = getRequestEvent();
	if (!locals.session) {
		error(401, 'You must be signed in to edit content.');
	}
	const owner = ((await getEnvVar('ADMIN_EMAIL')) ?? '').trim().toLowerCase();
	if (
		owner.length > 0 &&
		!owner.includes('example') &&
		locals.session.user.email.toLowerCase() !== owner
	) {
		error(403, 'This account is not the site owner.');
	}
}

async function requireDb() {
	if (!(await isDbConnected())) {
		error(503, DB_NOT_CONNECTED);
	}
}

/**
 * Write gate: database state first. In seed mode no session can exist
 * (getAuth() is null), so the honest error is the 503, not a 401.
 * When connected, the owner session is required before any DB work.
 */
async function requireWriteAccess() {
	await requireDb();
	await requireSession();
}

function splitLines(value: string): string[] {
	return value
		.split('\n')
		.map((line) => line.trim())
		.filter((line) => line.length > 0);
}

function splitComma(value: string): string[] {
	return value
		.split(',')
		.map((item) => item.trim())
		.filter((item) => item.length > 0);
}

function nullableString(value: string | undefined): string | null {
	const trimmed = (value ?? '').trim();
	return trimmed.length > 0 ? trimmed : null;
}

function parseSortOrder(value: string | undefined): number {
	const parsed = Number.parseInt(value ?? '', 10);
	return Number.isFinite(parsed) ? parsed : 0;
}

function isHttpsUrl(value: string): boolean {
	try {
		return new URL(value).protocol === 'https:';
	} catch {
		return false;
	}
}

const httpsLink = (message: string) =>
	v.pipe(
		v.string(),
		v.trim(),
		v.url(message),
		v.check((input) => input.startsWith('https://'), 'Use an https:// link.')
	);

const optionalId = v.optional(v.pipe(v.string(), v.maxLength(20)));
const optionalText = v.optional(v.string());

export const saveProfile = form(
	v.object({
		name: v.pipe(v.string(), v.trim(), v.minLength(1, 'Name is required.')),
		roleLines: v.string(),
		headline: v.string(),
		summary: v.string(),
		email: v.pipe(v.string(), v.trim(), v.email('Enter a valid email address.')),
		githubUrl: httpsLink('Enter the GitHub profile URL.'),
		mediumUrl: optionalText,
		availability: v.string(),
		experience: v.string(),
		education: v.string(),
		strengths: v.string()
	}),
	async (data, issue) => {
		await requireWriteAccess();

		if (splitLines(data.roleLines).length === 0) {
			invalid(issue.roleLines('Add at least one role line.'));
		}

		const values = {
			name: data.name.trim(),
			roleLines: splitLines(data.roleLines),
			headline: data.headline.trim(),
			summary: data.summary.trim(),
			email: data.email.trim(),
			githubUrl: data.githubUrl.trim(),
			mediumUrl: nullableString(data.mediumUrl),
			availability: data.availability.trim(),
			experience: splitLines(data.experience),
			education: splitLines(data.education),
			strengths: splitLines(data.strengths),
			updatedAt: new Date()
		};

		const [existing] = await (await getDb()).select({ id: profile.id }).from(profile).limit(1);
		if (existing) {
			await (await getDb()).update(profile).set(values).where(eq(profile.id, existing.id));
		} else {
			await (await getDb()).insert(profile).values({ id: 1, ...values });
		}

		return { success: true as const };
	}
);

export const saveProject = form(
	v.object({
		id: optionalId,
		slug: v.pipe(v.string(), v.trim(), v.minLength(1, 'Slug is required.')),
		title: v.pipe(v.string(), v.trim(), v.minLength(1, 'Title is required.')),
		summary: v.string(),
		description: v.string(),
		technologies: v.string(),
		githubUrl: httpsLink('Enter the GitHub repository URL.'),
		mediumUrl: optionalText,
		liveUrl: optionalText,
		coverImageUrl: httpsLink('Enter the cover image URL.'),
		galleryUrls: v.string(),
		featured: v.optional(v.boolean(), false),
		published: v.optional(v.boolean(), false),
		sortOrder: optionalText
	}),
	async (data, issue) => {
		await requireWriteAccess();

		const slug = data.slug.trim();
		const parsedId = Number.parseInt(data.id ?? '', 10);
		const id = Number.isFinite(parsedId) && parsedId > 0 ? parsedId : null;

		const clashes = await (await getDb())
			.select({ id: projects.id })
			.from(projects)
			.where(id ? and(eq(projects.slug, slug), ne(projects.id, id)) : eq(projects.slug, slug));
		const slugClash = clashes[0];
		if (slugClash) {
			invalid(issue.slug('A project with this slug already exists.'));
		}

		if (data.mediumUrl && data.mediumUrl.trim().length > 0 && !isHttpsUrl(data.mediumUrl.trim())) {
			invalid(issue.mediumUrl('Medium URL must be an https:// link.'));
		}
		if (data.liveUrl && data.liveUrl.trim().length > 0 && !isHttpsUrl(data.liveUrl.trim())) {
			invalid(issue.liveUrl('Live dashboard URL must be an https:// link.'));
		}
		if (splitLines(data.galleryUrls).some((url) => !isHttpsUrl(url))) {
			invalid(issue.galleryUrls('Gallery image URLs must be https:// links.'));
		}

		const values = {
			slug,
			title: data.title.trim(),
			summary: data.summary.trim(),
			description: data.description.trim(),
			technologies: splitComma(data.technologies),
			githubUrl: data.githubUrl.trim(),
			mediumUrl: nullableString(data.mediumUrl),
			liveUrl: nullableString(data.liveUrl),
			coverImageUrl: data.coverImageUrl.trim(),
			galleryUrls: splitLines(data.galleryUrls),
			featured: data.featured,
			published: data.published,
			sortOrder: parseSortOrder(data.sortOrder),
			updatedAt: new Date()
		};

		let savedId = id;
		try {
			if (id) {
				const [updated] = await (await getDb())
					.update(projects)
					.set(values)
					.where(eq(projects.id, id))
					.returning({ id: projects.id });
				if (!updated) {
					error(404, 'Project no longer exists. Reload the list and try again.');
				}
			} else {
				const [inserted] = await (await getDb())
					.insert(projects)
					.values(values)
					.returning({ id: projects.id });
				savedId = inserted?.id ?? null;
			}
		} catch (err) {
			const detail =
				err instanceof Error
					? `${err.message} ${String((err as { cause?: unknown }).cause ?? '')}`
					: String(err);
			if (/unique|duplicate|23505/i.test(detail)) {
				invalid(issue.slug('A project with this slug already exists.'));
			}
			throw err;
		}

		return { success: true as const, id: savedId };
	}
);

export const deleteProject = command(
	v.object({ id: v.number() }),
	async ({ id }) => {
		await requireWriteAccess();

		const [existing] = await (await getDb())
			.select({ id: projects.id })
			.from(projects)
			.where(eq(projects.id, id))
			.limit(1);
		if (!existing) error(404, 'Project not found.');

		await (await getDb()).delete(projects).where(eq(projects.id, id));
		return { success: true as const, id };
	}
);

export const saveArticle = form(
	v.object({
		id: optionalId,
		title: v.pipe(v.string(), v.trim(), v.minLength(1, 'Title is required.')),
		excerpt: v.string(),
		url: httpsLink('Enter the article URL.'),
		source: v.pipe(v.string(), v.minLength(1, 'Source is required.')),
		imageUrl: optionalText,
		publishedOn: optionalText,
		sortOrder: optionalText,
		published: v.optional(v.boolean(), false)
	}),
	async (data, issue) => {
		await requireWriteAccess();

		const parsedId = Number.parseInt(data.id ?? '', 10);
		const id = Number.isFinite(parsedId) && parsedId > 0 ? parsedId : null;

		const publishedOnRaw = (data.publishedOn ?? '').trim();
		let publishedOn: string | null = null;
		if (publishedOnRaw.length > 0) {
			if (!/^\d{4}-\d{2}-\d{2}$/.test(publishedOnRaw)) {
				invalid(issue.publishedOn('Date must use the format YYYY-MM-DD.'));
			}
			const parsedDate = new Date(`${publishedOnRaw}T00:00:00Z`);
			if (
				Number.isNaN(parsedDate.getTime()) ||
				parsedDate.toISOString().slice(0, 10) !== publishedOnRaw
			) {
				invalid(issue.publishedOn('That is not a real calendar date.'));
			}
			publishedOn = publishedOnRaw;
		}

		if (data.imageUrl && data.imageUrl.trim().length > 0 && !isHttpsUrl(data.imageUrl.trim())) {
			invalid(issue.imageUrl('Image URL must be an https:// link.'));
		}

		const values = {
			title: data.title.trim(),
			excerpt: data.excerpt.trim(),
			url: data.url.trim(),
			source: data.source.trim(),
			imageUrl: nullableString(data.imageUrl),
			publishedOn,
			sortOrder: parseSortOrder(data.sortOrder),
			published: data.published,
			updatedAt: new Date()
		};

		let savedId = id;
		if (id) {
			const [updated] = await (await getDb())
				.update(articles)
				.set(values)
				.where(eq(articles.id, id))
				.returning({ id: articles.id });
			if (!updated) {
				error(404, 'Article no longer exists. Reload the list and try again.');
			}
		} else {
			const [inserted] = await (await getDb())
				.insert(articles)
				.values(values)
				.returning({ id: articles.id });
			savedId = inserted?.id ?? null;
		}

		return { success: true as const, id: savedId };
	}
);

export const deleteArticle = command(
	v.object({ id: v.number() }),
	async ({ id }) => {
		await requireWriteAccess();

		const [existing] = await (await getDb())
			.select({ id: articles.id })
			.from(articles)
			.where(eq(articles.id, id))
			.limit(1);
		if (!existing) error(404, 'Article not found.');

		await (await getDb()).delete(articles).where(eq(articles.id, id));
		return { success: true as const, id };
	}
);

export const saveSkills = form(
	v.object({
		groupsJson: v.pipe(v.string(), v.minLength(2, 'Add at least one skill group.'))
	}),
	async (data, issue) => {
		await requireWriteAccess();

		let parsed: unknown;
		try {
			parsed = JSON.parse(data.groupsJson);
		} catch {
			invalid(issue.groupsJson('Skills data is not valid JSON.'));
		}

		if (!Array.isArray(parsed)) {
			invalid(issue.groupsJson('Skills data must be a list of groups.'));
		}
		const groups: { title: string; items: string[] }[] = [];
		for (const entry of parsed as unknown[]) {
			if (
				typeof entry !== 'object' ||
				entry === null ||
				typeof (entry as { title?: unknown }).title !== 'string' ||
				!Array.isArray((entry as { items?: unknown }).items)
			) {
				invalid(issue.groupsJson('Each skill group needs a title and a list of items.'));
			}
			const group = entry as { title: string; items: unknown[] };
			groups.push({
				title: group.title.trim(),
				items: group.items
					.filter((item): item is string => typeof item === 'string')
					.map((item) => item.trim())
					.filter((item) => item.length > 0)
			});
		}
		if (groups.length === 0 || groups.some((g) => g.title.length === 0)) {
			invalid(issue.groupsJson('Every skill group needs a title.'));
		}

		// Two-phase replace: insert new groups first, delete old ones
		// after, so a mid-save failure never leaves the list empty.
		const inserted = await (await getDb())
			.insert(skillGroups)
			.values(
				groups.map((group, index) => ({
					title: group.title,
					items: group.items,
					sortOrder: index + 1
				}))
			)
			.returning({ id: skillGroups.id });
		const insertedIds = inserted.map((row) => row.id);
		if (insertedIds.length > 0) {
			await (await getDb()).delete(skillGroups).where(notInArray(skillGroups.id, insertedIds));
		}

		return { success: true as const };
	}
);

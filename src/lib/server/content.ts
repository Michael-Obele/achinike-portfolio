import { asc, eq } from 'drizzle-orm';
import { getDb } from './db/index';
import { getDatabaseUrl } from './env';
import { articles, profile, projects, skillGroups } from './db/schema';
import {
	seedArticles,
	seedProfile,
	seedProjects,
	seedSkillGroups,
	type Article,
	type Profile,
	type Project,
	type SiteContent,
	type SkillGroup
} from './seed';

export type { Article, Profile, Project, SiteContent, SkillGroup };

/**
 * Connected only when a real Neon URL is present. The example URL from
 * .env.example (ep-example / user:password) means seed mode.
 */
export async function isDbConnected(): Promise<boolean> {
	const url = await getDatabaseUrl();
	return (
		url.length > 0 &&
		!url.includes('ep-example') &&
		!url.includes('user:password')
	);
}

function seedContent(includeUnpublished: boolean): SiteContent {
	return {
		profile: seedProfile,
		projects: includeUnpublished
			? [...seedProjects]
			: seedProjects.filter((p) => p.published),
		articles: includeUnpublished
			? [...seedArticles]
			: seedArticles.filter((a) => a.published),
		skillGroups: [...seedSkillGroups],
		source: 'seed'
	};
}

type DbProfile = typeof profile.$inferSelect;
type DbProject = typeof projects.$inferSelect;
type DbArticle = typeof articles.$inferSelect;
type DbSkillGroup = typeof skillGroups.$inferSelect;

function mapProfile(row: DbProfile): Profile {
	return {
		id: row.id,
		name: row.name,
		roleLines: row.roleLines ?? [],
		headline: row.headline,
		summary: row.summary,
		email: row.email,
		githubUrl: row.githubUrl,
		mediumUrl: row.mediumUrl,
		availability: row.availability,
		experience: row.experience ?? [],
		education: row.education ?? [],
		strengths: row.strengths ?? []
	};
}

function mapProject(row: DbProject): Project {
	return {
		id: row.id,
		slug: row.slug,
		title: row.title,
		summary: row.summary,
		description: row.description,
		technologies: row.technologies ?? [],
		githubUrl: row.githubUrl,
		mediumUrl: row.mediumUrl,
		liveUrl: row.liveUrl,
		coverImageUrl: row.coverImageUrl,
		galleryUrls: row.galleryUrls ?? [],
		featured: row.featured,
		sortOrder: row.sortOrder,
		published: row.published
	};
}

function mapArticle(row: DbArticle): Article {
	return {
		id: row.id,
		title: row.title,
		excerpt: row.excerpt,
		url: row.url,
		source: row.source,
		imageUrl: row.imageUrl,
		publishedOn: row.publishedOn,
		sortOrder: row.sortOrder,
		published: row.published
	};
}

function mapSkillGroup(row: DbSkillGroup): SkillGroup {
	return {
		id: row.id,
		title: row.title,
		items: row.items ?? [],
		sortOrder: row.sortOrder
	};
}

async function loadFromDb(includeUnpublished: boolean): Promise<SiteContent> {
	const db = await getDb();
	const [profileRows, projectRows, articleRows, skillRows] = await Promise.all([
		db.select().from(profile).limit(1),
		includeUnpublished
			? db.select().from(projects).orderBy(asc(projects.sortOrder), asc(projects.id))
			: db
					.select()
					.from(projects)
					.where(eq(projects.published, true))
					.orderBy(asc(projects.sortOrder), asc(projects.id)),
		includeUnpublished
			? db.select().from(articles).orderBy(asc(articles.sortOrder), asc(articles.id))
			: db
					.select()
					.from(articles)
					.where(eq(articles.published, true))
					.orderBy(asc(articles.sortOrder), asc(articles.id)),
		db.select().from(skillGroups).orderBy(asc(skillGroups.sortOrder), asc(skillGroups.id))
	]);

	const profileRow = profileRows[0];
	if (!profileRow) {
		// Tables exist but nothing seeded yet: serve seed content rather
		// than a blank page.
		return seedContent(includeUnpublished);
	}

	return {
		profile: mapProfile(profileRow),
		projects: projectRows.map(mapProject),
		articles: articleRows.map(mapArticle),
		skillGroups: skillRows.map(mapSkillGroup),
		source: 'db'
	};
}

/** Public content: published rows only, seed fallback on any failure. */
export async function getSiteContent(): Promise<SiteContent> {
	if (!(await isDbConnected())) return seedContent(false);
	try {
		return await loadFromDb(false);
	} catch {
		return seedContent(false);
	}
}

/** Admin content: includes unpublished rows, seed fallback on any failure. */
export async function getAllContent(): Promise<SiteContent> {
	if (!(await isDbConnected())) return seedContent(true);
	try {
		return await loadFromDb(true);
	} catch {
		return seedContent(true);
	}
}

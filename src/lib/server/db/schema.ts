import {
	boolean,
	date,
	integer,
	pgTable,
	serial,
	text,
	timestamp
} from 'drizzle-orm/pg-core';

export const profile = pgTable('profile', {
	id: integer('id').primaryKey(),
	name: text('name').notNull(),
	roleLines: text('role_lines').array().notNull(),
	headline: text('headline').notNull(),
	summary: text('summary').notNull(),
	email: text('email').notNull(),
	githubUrl: text('github_url').notNull(),
	mediumUrl: text('medium_url'),
	availability: text('availability').notNull(),
	experience: text('experience').array().notNull(),
	education: text('education').array().notNull(),
	strengths: text('strengths').array().notNull(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});

export const projects = pgTable('projects', {
	id: serial('id').primaryKey(),
	slug: text('slug').notNull().unique(),
	title: text('title').notNull(),
	summary: text('summary').notNull(),
	description: text('description').notNull(),
	technologies: text('technologies').array().notNull(),
	githubUrl: text('github_url').notNull(),
	mediumUrl: text('medium_url'),
	liveUrl: text('live_url'),
	coverImageUrl: text('cover_image_url').notNull(),
	galleryUrls: text('gallery_urls').array().notNull(),
	featured: boolean('featured').notNull().default(false),
	sortOrder: integer('sort_order').notNull().default(0),
	published: boolean('published').notNull().default(true),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});

export const articles = pgTable('articles', {
	id: serial('id').primaryKey(),
	title: text('title').notNull(),
	excerpt: text('excerpt').notNull(),
	url: text('url').notNull(),
	source: text('source').notNull(),
	imageUrl: text('image_url'),
	publishedOn: date('published_on'),
	sortOrder: integer('sort_order').notNull().default(0),
	published: boolean('published').notNull().default(true),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});

export const skillGroups = pgTable('skill_groups', {
	id: serial('id').primaryKey(),
	title: text('title').notNull(),
	items: text('items').array().notNull(),
	sortOrder: integer('sort_order').notNull().default(0)
});

// Better Auth tables. Object keys are camelCase field names the drizzle
// adapter expects (verified against @better-auth/core db schemas in
// node_modules after install); column names are snake_case.
export const user = pgTable('user', {
	id: text('id').primaryKey(),
	name: text('name').notNull(),
	email: text('email').notNull().unique(),
	emailVerified: boolean('email_verified').notNull().default(false),
	image: text('image'),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});

export const session = pgTable('session', {
	id: text('id').primaryKey(),
	expiresAt: timestamp('expires_at').notNull(),
	token: text('token').notNull().unique(),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow(),
	ipAddress: text('ip_address'),
	userAgent: text('user_agent'),
	userId: text('user_id')
		.notNull()
		.references(() => user.id, { onDelete: 'cascade' })
});

export const account = pgTable('account', {
	id: text('id').primaryKey(),
	accountId: text('account_id').notNull(),
	providerId: text('provider_id').notNull(),
	userId: text('user_id')
		.notNull()
		.references(() => user.id, { onDelete: 'cascade' }),
	accessToken: text('access_token'),
	refreshToken: text('refresh_token'),
	idToken: text('id_token'),
	accessTokenExpiresAt: timestamp('access_token_expires_at'),
	refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
	scope: text('scope'),
	password: text('password'),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});

export const verification = pgTable('verification', {
	id: text('id').primaryKey(),
	identifier: text('identifier').notNull(),
	value: text('value').notNull(),
	expiresAt: timestamp('expires_at').notNull(),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});

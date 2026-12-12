<script lang="ts">
	import ArrowRightIcon from '@lucide/svelte/icons/arrow-right';
	import DatabaseIcon from '@lucide/svelte/icons/database';
	import { Badge } from '#lib/components/ui/badge';
	import { Button } from '#lib/components/ui/button';
	import { Card, CardContent, CardHeader, CardTitle } from '#lib/components/ui/card';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const publishedProjects = $derived(data.projects.filter((p) => p.published).length);
	const publishedArticles = $derived(data.articles.filter((a) => a.published).length);
</script>

<svelte:head>
	<title>Dashboard overview | Achinike Portfolio</title>
</svelte:head>

<div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
	<Card class="border-slate-700 bg-card">
		<CardHeader><CardTitle class="text-base">Projects</CardTitle></CardHeader>
		<CardContent>
			<p class="font-mono text-3xl font-bold">{data.projects.length}</p>
			<p class="mt-1 text-sm text-muted-foreground">{publishedProjects} published</p>
		</CardContent>
	</Card>
	<Card class="border-slate-700 bg-card">
		<CardHeader><CardTitle class="text-base">Articles</CardTitle></CardHeader>
		<CardContent>
			<p class="font-mono text-3xl font-bold">{data.articles.length}</p>
			<p class="mt-1 text-sm text-muted-foreground">{publishedArticles} published</p>
		</CardContent>
	</Card>
	<Card class="border-slate-700 bg-card">
		<CardHeader><CardTitle class="text-base">Skill groups</CardTitle></CardHeader>
		<CardContent>
			<p class="font-mono text-3xl font-bold">{data.skillGroups.length}</p>
			<p class="mt-1 text-sm text-muted-foreground">shown on the public site</p>
		</CardContent>
	</Card>
	<Card class="border-slate-700 bg-card">
		<CardHeader><CardTitle class="text-base">Content source</CardTitle></CardHeader>
		<CardContent>
			<Badge variant={data.source === 'db' ? 'default' : 'secondary'} class="gap-1.5 py-1">
				<DatabaseIcon class="size-3.5" aria-hidden="true" />
				{data.source === 'db' ? 'Database (Neon)' : 'Seed mode'}
			</Badge>
			<p class="mt-2 text-sm text-muted-foreground">
				{data.source === 'db'
					? 'Public pages read the database.'
					: 'Public pages read built-in seed content until DATABASE_URL is connected.'}
			</p>
		</CardContent>
	</Card>
</div>

<h2 class="mt-10 text-xl font-semibold">Quick links</h2>
<div class="mt-4 flex flex-wrap gap-3">
	<Button href="/admin/profile" variant="outline" class="min-h-11">
		Edit profile
		<ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
	</Button>
	<Button href="/admin/projects" variant="outline" class="min-h-11">
		Edit projects
		<ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
	</Button>
	<Button href="/admin/articles" variant="outline" class="min-h-11">
		Edit articles
		<ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
	</Button>
	<Button href="/admin/skills" variant="outline" class="min-h-11">
		Edit skills
		<ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
	</Button>
	<Button href="/" class="min-h-11 bg-accent text-accent-foreground hover:bg-accent/85">
		View public site
		<ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
	</Button>
</div>

<p class="mt-8 max-w-2xl text-sm leading-relaxed text-muted-foreground">
	Signed in as <span class="font-medium text-foreground">{data.session?.user.email ?? 'seed mode (not signed in)'}</span>.
	Only the seeded owner account can sign in; public sign-up is disabled.
</p>

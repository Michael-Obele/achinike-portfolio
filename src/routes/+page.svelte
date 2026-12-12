<script lang="ts">
	import ArrowRightIcon from '@lucide/svelte/icons/arrow-right';
	import ArrowUpRightIcon from '@lucide/svelte/icons/arrow-up-right';
	import BookOpenIcon from '@lucide/svelte/icons/book-open';
	import BriefcaseIcon from '@lucide/svelte/icons/briefcase';
	import DatabaseIcon from '@lucide/svelte/icons/database';
	import FileTextIcon from '@lucide/svelte/icons/file-text';
	import FolderGitIcon from '@lucide/svelte/icons/folder-git';
	import GraduationCapIcon from '@lucide/svelte/icons/graduation-cap';
	import MailIcon from '@lucide/svelte/icons/mail';
	import SparklesIcon from '@lucide/svelte/icons/sparkles';
	import TrendingUpIcon from '@lucide/svelte/icons/trending-up';
	import GalleryDialog from '#lib/components/GalleryDialog.svelte';
	import NumberTicker from '#lib/components/NumberTicker.svelte';
	import ProjectCard from '#lib/components/ProjectCard.svelte';
	import Reveal from '#lib/components/Reveal.svelte';
	import RoleRotate from '#lib/components/RoleRotate.svelte';
	import SmartImage from '#lib/components/SmartImage.svelte';
	import { Button } from '#lib/components/ui/button';
	import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '#lib/components/ui/card';
	import { Separator } from '#lib/components/ui/separator';
	import type { Project } from '#lib/server/seed';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const profile = $derived(data.profile);
	const featuredProjects = $derived(
		data.projects
			.filter((p) => p.published && p.featured)
			.sort((a, b) => a.sortOrder - b.sortOrder)
	);
	const moreProjects = $derived(
		data.projects
			.filter((p) => p.published && !p.featured)
			.sort((a, b) => a.sortOrder - b.sortOrder)
	);
	const featuredCount = $derived(featuredProjects.length);

	let featuredWrappers = $state<HTMLElement[]>([]);
	let topmostStuck = $state(-1);

	$effect(() => {
		if (featuredProjects.length === 0) return;
		function updateTopmostStuck() {
			let topmost = -1;
			featuredWrappers.forEach((wrapper, i) => {
				if (!wrapper) return;
				const stickyTop = 88 + i * 14;
				const rect = wrapper.getBoundingClientRect();
				if (rect.top <= stickyTop + 1 && rect.bottom > stickyTop) {
					topmost = i;
				}
			});
			topmostStuck = topmost;
		}
		updateTopmostStuck();
		window.addEventListener('scroll', updateTopmostStuck, { passive: true });
		window.addEventListener('resize', updateTopmostStuck, { passive: true });
		return () => {
			window.removeEventListener('scroll', updateTopmostStuck);
			window.removeEventListener('resize', updateTopmostStuck);
		};
	});

	let selectedProject = $state<Project | null>(null);
	let dialogTrigger = $state<HTMLElement | null>(null);

	function openGallery(project: Project, trigger: HTMLElement) {
		selectedProject = project;
		dialogTrigger = trigger;
	}

	function closeGallery() {
		selectedProject = null;
	}
</script>

<svelte:head>
	<title>{profile.name} | {profile.roleLines[0]}</title>
	<meta name="description" content={profile.headline} />
</svelte:head>

<main id="top" class="mx-auto w-full max-w-6xl px-4 sm:px-6">
	<!-- Hero -->
	<section class="py-14 sm:py-20" aria-labelledby="hero-name">
		<Reveal>
			<p class="font-mono text-sm font-medium tracking-wide text-accent">
				{profile.availability}
			</p>
			<h1 id="hero-name" class="mt-3 text-4xl font-bold leading-tight sm:text-5xl">
				{profile.name}
			</h1>
			<p class="mt-3 text-2xl font-semibold text-slate-300 sm:text-3xl">
				<RoleRotate words={profile.roleLines} />
			</p>
			<p class="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
				{profile.headline}
			</p>
			<div class="mt-8 flex flex-wrap gap-3">
				<Button href="#work" size="lg" class="min-h-12 bg-accent text-accent-foreground hover:bg-accent/85">
					View projects
					<ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
				</Button>
				<Button href="#contact" size="lg" variant="outline" class="min-h-12">
					<MailIcon data-icon="inline-start" aria-hidden="true" />
					Get in touch
				</Button>
				{#if profile.mediumUrl}
					<Button
						href={profile.mediumUrl}
						target="_blank"
						rel="noreferrer"
						size="lg"
						variant="outline"
						class="min-h-12"
					>
						<BookOpenIcon data-icon="inline-start" aria-hidden="true" />
						Medium
						<ArrowUpRightIcon data-icon="inline-end" aria-hidden="true" />
					</Button>
				{/if}
			</div>

			<dl class="mt-12 grid max-w-xl grid-cols-2 gap-4">
				<div>
					<dt class="order-2 mt-1 block text-sm text-muted-foreground">Featured projects</dt>
					<dd class="font-mono text-3xl font-bold text-foreground">
						<NumberTicker value={featuredCount} />
					</dd>
				</div>
				<div>
					<dt class="mt-1 block text-sm text-muted-foreground">Public repositories</dt>
					<dd class="font-mono text-3xl font-bold text-foreground">
						<NumberTicker value={27} />
						<span class="block font-sans text-xs font-normal text-muted-foreground">
							Public GitHub repositories, Dec 2026
						</span>
					</dd>
				</div>
			</dl>
		</Reveal>
	</section>

	<Separator />

	<!-- Featured work -->
	<section id="work" class="scroll-mt-24 py-14 sm:py-16" aria-labelledby="work-title">
		<Reveal>
			<div class="flex items-center gap-3">
				<span class="flex size-11 items-center justify-center rounded-xl bg-slate-800 text-accent" aria-hidden="true">
					<TrendingUpIcon class="size-5" />
				</span>
				<h2 id="work-title" class="text-3xl font-bold">Featured work</h2>
			</div>
			<p class="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
				{featuredProjects.length} featured portfolio project{featuredProjects.length === 1 ? '' : 's'} built with Power BI, DAX, Power Query and SQL. Open the
				screenshots to see the dashboards, then follow the GitHub link for the full repository.
			</p>
		</Reveal>

		{#if featuredProjects.length === 0 && moreProjects.length === 0}
			<p class="mt-8 text-muted-foreground">No projects published yet.</p>
		{:else}
			{#if featuredProjects.length > 0}
				<div class="mt-10 space-y-10">
					{#each featuredProjects as project, i (project.id)}
						<div
							bind:this={featuredWrappers[i]}
							inert={i < topmostStuck}
							class="sticky"
							style="top: {88 + i * 14}px"
						>
							<ProjectCard {project} index={i} onSelect={openGallery} />
						</div>
					{/each}
				</div>
			{/if}

			{#if moreProjects.length > 0}
				<h3 id="more-work-title" class="mt-14 text-2xl font-bold">More work</h3>
				<div class="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
					{#each moreProjects as project, i (project.id)}
						<ProjectCard {project} index={i} onSelect={openGallery} />
					{/each}
				</div>
			{/if}
		{/if}
	</section>

	<Separator />

	<!-- Skills -->
	<section id="skills" class="scroll-mt-24 py-14 sm:py-16" aria-labelledby="skills-title">
		<Reveal>
			<div class="flex items-center gap-3">
				<span class="flex size-11 items-center justify-center rounded-xl bg-slate-800 text-accent" aria-hidden="true">
					<DatabaseIcon class="size-5" />
				</span>
				<h2 id="skills-title" class="text-3xl font-bold">Skills</h2>
			</div>
		</Reveal>
		<div class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
			{#each data.skillGroups as group (group.id)}
				<Reveal>
					<Card class="h-full border-slate-700 bg-card">
						<CardHeader>
							<CardTitle>{group.title}</CardTitle>
						</CardHeader>
						<CardContent>
							<ul class="space-y-2">
								{#each group.items as item}
									<li class="flex items-baseline gap-2 text-sm leading-relaxed text-muted-foreground">
										<span class="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true"></span>
										<span>{item}</span>
									</li>
								{/each}
							</ul>
						</CardContent>
					</Card>
				</Reveal>
			{/each}
		</div>
	</section>

	<Separator />

	<!-- Experience, education, strengths -->
	<section id="experience" class="scroll-mt-24 py-14 sm:py-16" aria-labelledby="experience-title">
		<Reveal>
			<h2 id="experience-title" class="text-3xl font-bold">Experience and education</h2>
			<p class="mt-3 max-w-2xl leading-relaxed text-muted-foreground">{profile.summary}</p>
		</Reveal>
		<div class="mt-8 grid gap-5 md:grid-cols-3">
			<Reveal>
				<Card class="h-full border-slate-700 bg-card">
					<CardHeader>
						<CardTitle class="flex items-center gap-2 text-base">
							<BriefcaseIcon class="size-5 text-accent" aria-hidden="true" />
							Experience
						</CardTitle>
					</CardHeader>
					<CardContent>
						<ul class="space-y-2.5 text-sm leading-relaxed text-muted-foreground">
							{#each profile.experience as line}
								<li>{line}</li>
							{/each}
						</ul>
					</CardContent>
				</Card>
			</Reveal>
			<Reveal>
				<Card class="h-full border-slate-700 bg-card">
					<CardHeader>
						<CardTitle class="flex items-center gap-2 text-base">
							<GraduationCapIcon class="size-5 text-accent" aria-hidden="true" />
							Education
						</CardTitle>
					</CardHeader>
					<CardContent>
						<ul class="space-y-2.5 text-sm leading-relaxed text-muted-foreground">
							{#each profile.education as line}
								<li>{line}</li>
							{/each}
						</ul>
					</CardContent>
				</Card>
			</Reveal>
			<Reveal>
				<Card class="h-full border-slate-700 bg-card">
					<CardHeader>
						<CardTitle class="flex items-center gap-2 text-base">
							<SparklesIcon class="size-5 text-accent" aria-hidden="true" />
							Strengths
						</CardTitle>
					</CardHeader>
					<CardContent>
						<ul class="space-y-2.5 text-sm leading-relaxed text-muted-foreground">
							{#each profile.strengths as line}
								<li>{line}</li>
							{/each}
						</ul>
					</CardContent>
				</Card>
			</Reveal>
		</div>
	</section>

	{#if data.articles.length > 0}
		<Separator />
		<section id="articles" class="scroll-mt-24 py-14 sm:py-16" aria-labelledby="articles-title">
			<Reveal>
				<div class="flex items-center gap-3">
					<span class="flex size-11 items-center justify-center rounded-xl bg-slate-800 text-accent" aria-hidden="true">
						<FileTextIcon class="size-5" />
					</span>
					<h2 id="articles-title" class="text-3xl font-bold">Articles</h2>
				</div>
			</Reveal>
			<div class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
				{#each data.articles as article (article.id)}
					<Reveal>
						<Card class="flex h-full flex-col overflow-hidden border-slate-700 bg-card">
							{#if article.imageUrl}
								<div class="aspect-[16/9] overflow-hidden bg-slate-900">
									<SmartImage src={article.imageUrl} alt={`Image for ${article.title}`} fallbackHint="Article image unavailable — open the article to view it." />
								</div>
							{/if}
							<CardHeader>
								<CardTitle class="leading-snug">{article.title}</CardTitle>
								<p class="pt-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
									{article.source}{#if article.publishedOn} · {article.publishedOn}{/if}
								</p>
							</CardHeader>
							<CardContent class="flex-1">
								<p class="line-clamp-4 text-sm leading-relaxed text-muted-foreground">{article.excerpt}</p>
							</CardContent>
							<CardFooter>
								<Button href={article.url} target="_blank" rel="noreferrer" variant="outline" class="min-h-11">
									Read article
									<ArrowUpRightIcon data-icon="inline-end" aria-hidden="true" />
								</Button>
							</CardFooter>
						</Card>
					</Reveal>
				{/each}
			</div>
		</section>
	{/if}

	<Separator />

	<!-- Contact -->
	<section id="contact" class="scroll-mt-24 py-14 sm:py-16" aria-labelledby="contact-title">
		<Reveal>
			<h2 id="contact-title" class="text-3xl font-bold">Get in touch</h2>
			<p class="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
				Send an email or browse the repositories on GitHub.
			</p>
			<div class="mt-7 flex flex-wrap gap-3">
				<Button href={`mailto:${profile.email}`} size="lg" class="min-h-12 bg-accent text-accent-foreground hover:bg-accent/85">
					<MailIcon data-icon="inline-start" aria-hidden="true" />
					{profile.email}
				</Button>
				<Button
					href={profile.githubUrl}
					target="_blank"
					rel="noreferrer"
					size="lg"
					variant="outline"
					class="min-h-12"
				>
					<FolderGitIcon data-icon="inline-start" aria-hidden="true" />
					GitHub
					<ArrowUpRightIcon data-icon="inline-end" aria-hidden="true" />
				</Button>
				{#if profile.mediumUrl}
					<Button
						href={profile.mediumUrl}
						target="_blank"
						rel="noreferrer"
						size="lg"
						variant="outline"
						class="min-h-12"
					>
						<BookOpenIcon data-icon="inline-start" aria-hidden="true" />
						Medium
						<ArrowUpRightIcon data-icon="inline-end" aria-hidden="true" />
					</Button>
				{/if}
			</div>
		</Reveal>
	</section>
</main>

<GalleryDialog project={selectedProject} trigger={dialogTrigger} onClose={closeGallery} />

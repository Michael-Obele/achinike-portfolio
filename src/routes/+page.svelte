<script lang="ts">
	import ArrowUpRightIcon from '@lucide/svelte/icons/arrow-up-right';
	import BookOpenIcon from '@lucide/svelte/icons/book-open';
	import EyeIcon from '@lucide/svelte/icons/eye';
	import FolderGitIcon from '@lucide/svelte/icons/folder-git';
	import GalleryDialog from '#lib/components/GalleryDialog.svelte';
	import Reveal from '#lib/components/Reveal.svelte';
	import SmartImage from '#lib/components/SmartImage.svelte';
	import type { Project } from '#lib/server/seed';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const profile = $derived(data.profile);
	const projects = $derived(data.projects);

	let selectedProject = $state<Project | null>(null);
	let dialogTrigger = $state<HTMLElement | null>(null);

	function openGallery(project: Project, trigger: HTMLElement) {
		selectedProject = project;
		dialogTrigger = trigger;
	}

	function closeGallery() {
		selectedProject = null;
	}

	function pad(index: number): string {
		return String(index + 1).padStart(2, '0');
	}

	function descriptionLines(project: Project): string[] {
		return project.description
			.split('\n')
			.map((line) => line.trim())
			.filter(Boolean);
	}
</script>

<svelte:head>
	<title>{profile.name} | {profile.roleLines[0]}</title>
	<meta name="description" content={profile.headline} />
</svelte:head>

<main id="content" class="mx-auto w-full max-w-6xl px-4 sm:px-6">
	<!-- Cover -->
	<section aria-labelledby="hero-name" class="border-b-2 border-foreground/70 pb-12 pt-12 sm:pt-16">
		<Reveal>
			<div class="flex items-baseline justify-between gap-4 font-mono text-xs uppercase tracking-widest text-muted-foreground">
				<p>{profile.roleLines.join(' · ')}</p>
				<p class="hidden text-right sm:block">{profile.availability}</p>
			</div>
			<h1 id="hero-name" class="mt-10 font-serif text-5xl font-semibold leading-[1.04] tracking-tight text-foreground sm:text-6xl">
				{profile.name}
			</h1>
			<p class="mt-6 max-w-3xl font-serif text-2xl leading-snug text-foreground/90">
				{profile.headline}
			</p>
			<div class="mt-9 flex flex-wrap items-center gap-x-7 gap-y-2">
				<a
					href={`mailto:${profile.email}`}
					class="inline-flex min-h-11 items-center text-sm font-semibold text-foreground underline decoration-accent decoration-2 underline-offset-4 transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
				>
					{profile.email}
				</a>
				<a
					href={profile.githubUrl}
					target="_blank"
					rel="noreferrer"
					class="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-foreground underline-offset-4 transition-colors hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
				>
					<FolderGitIcon class="size-4" aria-hidden="true" />
					GitHub
					<ArrowUpRightIcon class="size-3.5" aria-hidden="true" />
				</a>
				{#if profile.mediumUrl}
					<a
						href={profile.mediumUrl}
						target="_blank"
						rel="noreferrer"
						class="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-foreground underline-offset-4 transition-colors hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
					>
						<BookOpenIcon class="size-4" aria-hidden="true" />
						Medium
						<ArrowUpRightIcon class="size-3.5" aria-hidden="true" />
					</a>
				{/if}
				<a
					href="#work"
					class="inline-flex min-h-11 items-center text-sm font-semibold text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
				>
					Read the work
				</a>
			</div>
		</Reveal>
	</section>

	<!-- Contents -->
	<section id="work" class="scroll-mt-24 py-12 sm:py-16" aria-labelledby="work-title">
		<Reveal>
			<p class="font-mono text-xs uppercase tracking-widest text-accent">Contents</p>
			<h2 id="work-title" class="mt-2 font-serif text-3xl font-semibold text-foreground sm:text-4xl">
				{projects.length} projects
			</h2>
			<p class="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
				Each project is documented below with screenshots from the original dashboards.
				Full repositories, queries, and write-ups are on GitHub.
			</p>
		</Reveal>

		{#if projects.length === 0}
			<p class="mt-8 text-muted-foreground">No projects published yet.</p>
		{:else}
			<ol class="mt-8">
				{#each projects as project, i (project.id)}
					<li class="border-t border-border last:border-b">
						<a
							href={`#${project.slug}`}
							class="group flex min-h-11 items-center gap-4 py-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:gap-6"
						>
							<span class="w-8 shrink-0 font-mono text-sm text-muted-foreground">{pad(i)}</span>
							<span class="min-w-0 flex-1">
								<span class="block truncate font-serif text-xl font-semibold text-foreground underline-offset-4 group-hover:text-accent group-hover:underline sm:text-2xl">
									{project.title}
								</span>
								{#if project.featured}
									<span class="mt-1 block font-mono text-[11px] uppercase tracking-widest text-accent">
										Featured
									</span>
								{/if}
							</span>
							<span class="hidden max-w-56 shrink-0 truncate text-right font-mono text-xs uppercase tracking-wide text-muted-foreground lg:block">
								{project.technologies.join(' · ')}
							</span>
							<span class="hidden aspect-[16/10] w-32 shrink-0 overflow-hidden rounded-sm border border-border bg-white md:block lg:w-40">
								<SmartImage src={project.coverImageUrl} alt="" eager={i === 0} />
							</span>
						</a>
					</li>
				{/each}
			</ol>
		{/if}
	</section>

	<!-- Project exhibits -->
	{#each projects as project, i (project.id)}
		<article id={project.slug} class="scroll-mt-28 border-t border-border py-12 sm:py-14" aria-labelledby={`project-title-${i}`}>
			<div class="grid gap-8 lg:grid-cols-12 lg:gap-12">
				<figure class="lg:col-span-6">
					<button
						type="button"
						aria-label={`View all screenshots of ${project.title}`}
						onclick={(event) => openGallery(project, event.currentTarget)}
						class="block w-full cursor-pointer rounded-md border border-border bg-white p-2 text-left shadow-sm transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
					>
						<span class="block aspect-[16/10] w-full overflow-hidden bg-muted">
							<SmartImage src={project.coverImageUrl} alt={`Cover screenshot of ${project.title}`} eager={i === 0} />
						</span>
					</button>
					<figcaption class="mt-3 flex flex-wrap items-baseline justify-between gap-2 font-mono text-xs text-muted-foreground">
						<span>Exhibit {pad(i)} — {project.title}</span>
						<span>Click to enlarge</span>
					</figcaption>
				</figure>

				<div class="lg:col-span-6">
					<p class="font-mono text-xs uppercase tracking-widest text-accent">
						Project {pad(i)}{#if project.featured} · Featured{/if}
					</p>
					<h3 id={`project-title-${i}`} class="mt-2 font-serif text-3xl font-semibold leading-tight text-foreground">
						{project.title}
					</h3>
					<p class="mt-4 text-lg leading-relaxed text-muted-foreground">{project.summary}</p>

					{#if descriptionLines(project).length > 0}
						<h4 class="mt-7 font-serif text-lg font-semibold text-foreground">What was done</h4>
						<ul class="mt-3 space-y-2.5 leading-relaxed text-foreground/90">
							{#each descriptionLines(project) as line}
								<li class="flex gap-3">
									<span class="mt-[0.65em] size-1.5 shrink-0 bg-accent" aria-hidden="true"></span>
									<span>{line}</span>
								</li>
							{/each}
						</ul>
					{/if}

					<p class="mt-7 font-mono text-xs uppercase tracking-widest text-muted-foreground">
						<span class="sr-only">Technologies: </span>{project.technologies.join(' · ')}
					</p>

					<div class="mt-4 flex flex-wrap items-center gap-x-6 gap-y-1">
						<a
							href={project.githubUrl}
							target="_blank"
							rel="noreferrer"
							class="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-foreground underline-offset-4 transition-colors hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
						>
							<FolderGitIcon class="size-4" aria-hidden="true" />
							GitHub repository
							<ArrowUpRightIcon class="size-3.5" aria-hidden="true" />
						</a>
						{#if project.mediumUrl}
							<a
								href={project.mediumUrl}
								target="_blank"
								rel="noreferrer"
								class="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-foreground underline-offset-4 transition-colors hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
							>
								<BookOpenIcon class="size-4" aria-hidden="true" />
								Read on Medium
								<ArrowUpRightIcon class="size-3.5" aria-hidden="true" />
							</a>
						{/if}
						{#if project.liveUrl}
							<a
								href={project.liveUrl}
								target="_blank"
								rel="noreferrer"
								class="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-foreground underline-offset-4 transition-colors hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
							>
								Live dashboard
								<ArrowUpRightIcon class="size-3.5" aria-hidden="true" />
							</a>
						{/if}
						<button
							type="button"
							onclick={(event) => openGallery(project, event.currentTarget)}
							class="inline-flex min-h-11 cursor-pointer items-center gap-1.5 text-sm font-semibold text-foreground underline decoration-accent decoration-2 underline-offset-4 transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
						>
							<EyeIcon class="size-4" aria-hidden="true" />
							All screenshots
						</button>
					</div>
				</div>
			</div>
		</article>
	{/each}

	<!-- Skills appendix -->
	<section id="skills" class="scroll-mt-24 border-t border-border py-12 sm:py-16" aria-labelledby="skills-title">
		<Reveal>
			<p class="font-mono text-xs uppercase tracking-widest text-accent">Appendix</p>
			<h2 id="skills-title" class="mt-2 font-serif text-3xl font-semibold text-foreground sm:text-4xl">Skills</h2>
		</Reveal>
		<dl class="mt-8">
			{#each data.skillGroups as group (group.id)}
				<div class="grid gap-1 border-t border-border py-5 sm:grid-cols-[240px_1fr] sm:gap-8">
					<dt class="font-serif text-xl font-semibold text-foreground">{group.title}</dt>
					<dd class="leading-relaxed text-muted-foreground">{group.items.join(' · ')}</dd>
				</div>
			{/each}
			<div class="border-t border-border"></div>
		</dl>
	</section>

	<!-- Background -->
	<section id="experience" class="scroll-mt-24 border-t border-border py-12 sm:py-16" aria-labelledby="experience-title">
		<Reveal>
			<p class="font-mono text-xs uppercase tracking-widest text-accent">Background</p>
			<h2 id="experience-title" class="mt-2 font-serif text-3xl font-semibold text-foreground sm:text-4xl">Experience and education</h2>
		</Reveal>
		<div class="mt-8 grid gap-10 lg:grid-cols-12">
			<p class="font-serif text-xl leading-relaxed text-foreground/90 lg:col-span-5">{profile.summary}</p>
			<div class="grid gap-8 sm:grid-cols-3 lg:col-span-7">
				<div>
					<h3 class="border-t border-border pt-4 font-serif text-lg font-semibold text-foreground">Experience</h3>
					<ul class="mt-3 space-y-2.5 text-sm leading-relaxed text-muted-foreground">
						{#each profile.experience as line}
							<li>{line}</li>
						{/each}
					</ul>
				</div>
				<div>
					<h3 class="border-t border-border pt-4 font-serif text-lg font-semibold text-foreground">Education</h3>
					<ul class="mt-3 space-y-2.5 text-sm leading-relaxed text-muted-foreground">
						{#each profile.education as line}
							<li>{line}</li>
						{/each}
					</ul>
				</div>
				<div>
					<h3 class="border-t border-border pt-4 font-serif text-lg font-semibold text-foreground">Strengths</h3>
					<ul class="mt-3 space-y-2.5 text-sm leading-relaxed text-muted-foreground">
						{#each profile.strengths as line}
							<li>{line}</li>
						{/each}
					</ul>
				</div>
			</div>
		</div>
	</section>

	{#if data.articles.length > 0}
		<section id="articles" class="scroll-mt-24 border-t border-border py-12 sm:py-16" aria-labelledby="articles-title">
			<Reveal>
				<p class="font-mono text-xs uppercase tracking-widest text-accent">Writing</p>
				<h2 id="articles-title" class="mt-2 font-serif text-3xl font-semibold text-foreground sm:text-4xl">Articles</h2>
			</Reveal>
			<div class="mt-8">
				{#each data.articles as article (article.id)}
					<a
						href={article.url}
						target="_blank"
						rel="noreferrer"
						class="group grid items-baseline gap-1 border-t border-border py-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:grid-cols-[130px_1fr_auto] sm:gap-6"
					>
						<span class="font-mono text-xs uppercase tracking-wide text-muted-foreground">
							{article.publishedOn ?? article.source}
						</span>
						<span>
							<span class="block font-serif text-xl font-semibold text-foreground underline-offset-4 group-hover:text-accent group-hover:underline">
								{article.title}
							</span>
							{#if article.excerpt}
								<span class="mt-1 line-clamp-2 block leading-relaxed text-muted-foreground">{article.excerpt}</span>
							{/if}
						</span>
						<span class="inline-flex items-center gap-1 font-mono text-xs uppercase tracking-wide text-muted-foreground">
							{article.source}
							<ArrowUpRightIcon class="size-3.5" aria-hidden="true" />
						</span>
					</a>
				{/each}
				<div class="border-t border-border"></div>
			</div>
		</section>
	{/if}

	<!-- Contact -->
	<section id="contact" class="scroll-mt-24 border-t-2 border-foreground/70 py-14 sm:py-20" aria-labelledby="contact-title">
		<Reveal>
			<p class="font-mono text-xs uppercase tracking-widest text-accent">Contact</p>
			<h2 id="contact-title" class="mt-3 font-serif text-4xl font-semibold text-foreground sm:text-5xl">Get in touch</h2>
			<p class="mt-8">
				<a
					href={`mailto:${profile.email}`}
					class="break-all font-serif text-2xl font-semibold text-foreground underline decoration-accent decoration-2 underline-offset-8 transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:text-3xl"
				>
					{profile.email}
				</a>
			</p>
			<div class="mt-6 flex flex-wrap gap-x-7 gap-y-2">
				<a
					href={profile.githubUrl}
					target="_blank"
					rel="noreferrer"
					class="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-foreground underline-offset-4 transition-colors hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
				>
					<FolderGitIcon class="size-4" aria-hidden="true" />
					GitHub
					<ArrowUpRightIcon class="size-3.5" aria-hidden="true" />
				</a>
				{#if profile.mediumUrl}
					<a
						href={profile.mediumUrl}
						target="_blank"
						rel="noreferrer"
						class="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-foreground underline-offset-4 transition-colors hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
					>
						<BookOpenIcon class="size-4" aria-hidden="true" />
						Medium
						<ArrowUpRightIcon class="size-3.5" aria-hidden="true" />
					</a>
				{/if}
			</div>
		</Reveal>
	</section>
</main>

<GalleryDialog project={selectedProject} trigger={dialogTrigger} onClose={closeGallery} />
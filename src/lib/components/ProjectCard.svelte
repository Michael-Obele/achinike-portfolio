<script lang="ts">
	import ArrowUpRightIcon from '@lucide/svelte/icons/arrow-up-right';
	import BookOpenIcon from '@lucide/svelte/icons/book-open';
	import EyeIcon from '@lucide/svelte/icons/eye';
	import FolderGitIcon from '@lucide/svelte/icons/folder-git';
	import { Badge } from '#lib/components/ui/badge';
	import { Button } from '#lib/components/ui/button';
	import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '#lib/components/ui/card';
	import SmartImage from './SmartImage.svelte';
	import type { Project } from '#lib/server/seed';

	interface Props {
		project: Project;
		index?: number;
		onSelect: (project: Project, trigger: HTMLElement) => void;
	}

	let { project, index = 0, onSelect }: Props = $props();

	const visibleTech = $derived(project.technologies.slice(0, 4));
	const extraTechCount = $derived(Math.max(0, project.technologies.length - 4));
</script>

<Card class="overflow-hidden border-slate-700 bg-card shadow-xl shadow-black/30">
	<div class="aspect-[16/10] w-full overflow-hidden bg-slate-900">
		<SmartImage
			src={project.coverImageUrl}
			alt={`Cover screenshot of ${project.title}`}
			eager={index === 0}
		/>
	</div>
	<CardHeader>
		<CardTitle class="text-lg leading-snug text-foreground">{project.title}</CardTitle>
		<div class="flex flex-wrap gap-1.5 pt-1" aria-label="Technologies">
			{#each visibleTech as tech}
				<Badge variant="secondary">{tech}</Badge>
			{/each}
			{#if extraTechCount > 0}
				<Badge variant="outline">+{extraTechCount} more</Badge>
			{/if}
		</div>
	</CardHeader>
	<CardContent>
		<p class="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{project.summary}</p>
	</CardContent>
	<CardFooter class="flex flex-wrap gap-2">
		<Button href={project.githubUrl} target="_blank" rel="noreferrer" variant="outline" class="min-h-11">
			<FolderGitIcon data-icon="inline-start" aria-hidden="true" />
			GitHub
			<ArrowUpRightIcon data-icon="inline-end" aria-hidden="true" />
		</Button>
		{#if project.mediumUrl}
			<Button href={project.mediumUrl} target="_blank" rel="noreferrer" variant="outline" class="min-h-11">
				<BookOpenIcon data-icon="inline-start" aria-hidden="true" />
				Medium
				<ArrowUpRightIcon data-icon="inline-end" aria-hidden="true" />
			</Button>
		{/if}
		{#if project.liveUrl}
			<Button href={project.liveUrl} target="_blank" rel="noreferrer" variant="outline" class="min-h-11">
				Live dashboard
				<ArrowUpRightIcon data-icon="inline-end" aria-hidden="true" />
			</Button>
		{/if}
		<Button
			variant="default"
			class="min-h-11 bg-accent text-accent-foreground hover:bg-accent/85"
			onclick={(event) => onSelect(project, event.currentTarget)}
		>
			<EyeIcon data-icon="inline-start" aria-hidden="true" />
			View screenshots
		</Button>
	</CardFooter>
</Card>

<script lang="ts">
	import ArrowUpRightIcon from '@lucide/svelte/icons/arrow-up-right';
	import BookOpenIcon from '@lucide/svelte/icons/book-open';
	import FolderGitIcon from '@lucide/svelte/icons/folder-git';
	import XIcon from '@lucide/svelte/icons/x';
	import { Badge } from '#lib/components/ui/badge';
	import { Button } from '#lib/components/ui/button';
	import SmartImage from './SmartImage.svelte';
	import type { Project } from '#lib/server/seed';

	interface Props {
		project: Project | null;
		trigger?: HTMLElement | null;
		onClose: () => void;
	}

	let { project, trigger = null, onClose }: Props = $props();

	let dialog = $state<HTMLDialogElement | null>(null);

	const images = $derived(
		project
			? [...new Set([project.coverImageUrl, ...project.galleryUrls].filter(Boolean))]
			: []
	);
	const descriptionLines = $derived(
		project ? project.description.split('\n').map((l) => l.trim()).filter(Boolean) : []
	);

	$effect(() => {
		if (!dialog) return;
		if (project && !dialog.open) {
			dialog.showModal();
		} else if (!project && dialog.open) {
			dialog.close();
		}
	});

	function handleClose() {
		onClose();
		trigger?.focus();
	}

	function handleBackdropClick(event: MouseEvent) {
		if (event.target === dialog) {
			dialog?.close();
		}
	}
</script>

<dialog
	bind:this={dialog}
	class="w-[min(56rem,calc(100vw-2rem))] max-w-none rounded-2xl border border-slate-700 bg-card p-0 text-foreground shadow-2xl backdrop:bg-black/70"
	aria-labelledby="gallery-title"
	onclose={handleClose}
	onclick={handleBackdropClick}
>
	{#if project}
		<div class="max-h-[85vh] overflow-y-auto p-5 sm:p-7">
			<div class="flex items-start justify-between gap-4">
				<h2 id="gallery-title" class="text-xl font-semibold leading-snug sm:text-2xl">
					{project.title}
				</h2>
				<Button
					variant="ghost"
					size="icon"
					class="min-h-11 min-w-11 shrink-0"
					aria-label="Close screenshots"
					onclick={() => dialog?.close()}
				>
					<XIcon aria-hidden="true" />
				</Button>
			</div>

			<div class="mt-3 flex flex-wrap gap-1.5" aria-label="Technologies">
				{#each project.technologies as tech}
					<Badge variant="secondary">{tech}</Badge>
				{/each}
			</div>

			<p class="mt-4 leading-relaxed text-muted-foreground">{project.summary}</p>

			{#if descriptionLines.length > 0}
				<ul class="mt-3 list-disc space-y-1.5 pl-5 leading-relaxed text-foreground">
					{#each descriptionLines as line}
						<li>{line}</li>
					{/each}
				</ul>
			{/if}

			<div class="mt-5 flex flex-wrap gap-2">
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
			</div>

			<div class="mt-6 grid gap-4 sm:grid-cols-2">
				{#each images as src, i (src + i)}
					<figure>
						<div class="aspect-[16/10] overflow-hidden rounded-xl border border-slate-700 bg-slate-900">
							<SmartImage {src} alt={`Screenshot ${i + 1} of ${project.title}`} />
						</div>
						<figcaption class="mt-1.5 text-xs text-muted-foreground">
							Screenshot {i + 1} of {images.length}
						</figcaption>
					</figure>
				{/each}
			</div>
		</div>
	{/if}
</dialog>

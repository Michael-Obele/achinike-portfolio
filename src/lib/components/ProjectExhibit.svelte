<script lang="ts">
	import { Card, CardContent } from '#lib/components/ui/card';
	import * as ToggleGroup from '#lib/components/ui/toggle-group';
	import SmartImage from '#lib/components/SmartImage.svelte';
	import type { Project } from '#lib/server/seed';

	interface Props {
		project: Project;
		index: number;
		onOpen: (trigger: HTMLElement) => void;
	}

	let { project, index, onOpen }: Props = $props();

	const images = $derived(
		[...new Set([project.coverImageUrl, ...project.galleryUrls].filter(Boolean))]
	);

	let selected = $state(0);
	let toggleValue = $state<string>('0');

	const currentIndex = $derived(images.length > 0 ? Math.min(selected, images.length - 1) : 0);
	const currentSrc = $derived(images[currentIndex] ?? null);

	$effect(() => {
		// Keep the toggle in range if images ever shrink below the selection.
		if (toggleValue !== String(currentIndex) && images[Number(toggleValue)] === undefined) {
			toggleValue = String(currentIndex);
		}
	});

	function handleValueChange(value: string) {
		if (!value) {
			// A single toggle group can be deselected; keep the current plate.
			toggleValue = String(currentIndex);
			return;
		}
		const next = Number(value);
		if (Number.isInteger(next) && images[next] !== undefined) {
			selected = next;
		}
	}

	function pad(i: number): string {
		return String(i + 1).padStart(2, '0');
	}
</script>

<figure class="lg:col-span-7">
	<Card class="gap-0 py-0 shadow-sm">
		<CardContent class="p-2">
			<button
				type="button"
				aria-label={'View all screenshots of ' + project.title}
				onclick={(event) => onOpen(event.currentTarget)}
				class="block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
			>
				<span class="block min-h-48 w-full bg-white">
					<SmartImage
						src={currentSrc}
						alt={images.length
							? 'Screenshot ' + (currentIndex + 1) + ' of ' + images.length + ': ' + project.title
							: 'Screenshot unavailable: ' + project.title}
						fit="contain"
						eager={index === 0}
					/>
				</span>
			</button>
		</CardContent>
	</Card>

	{#if images.length > 1}
		<ToggleGroup.Root
			type="single"
			variant="outline"
			spacing={2}
			bind:value={toggleValue}
			onValueChange={handleValueChange}
			aria-label={'Screenshots of ' + project.title}
			class="mt-3 w-full flex-wrap"
		>
			{#each images as src, k (src)}
				<ToggleGroup.Item
					value={String(k)}
					aria-label={'Show screenshot ' + (k + 1) + ' of ' + images.length + ' from ' + project.title}
					class={'h-16 w-24 shrink-0 items-stretch overflow-hidden p-1 ' +
						(currentIndex === k ? 'ring-2 ring-accent' : '')}
				>
					<span class="block h-full w-full overflow-hidden rounded-sm bg-white" aria-hidden="true">
						<SmartImage {src} alt="" fit="cover" />
					</span>
				</ToggleGroup.Item>
			{/each}
		</ToggleGroup.Root>
	{/if}
	<figcaption
		class="mt-3 flex flex-wrap items-baseline justify-between gap-2 font-mono text-xs text-muted-foreground"
	>
		<span>Exhibit {pad(index)} — {project.title}</span>
		<span>
			{images.length
				? 'Screenshot ' + (currentIndex + 1) + ' of ' + images.length
				: 'No screenshot'}
		</span>
	</figcaption>
</figure>

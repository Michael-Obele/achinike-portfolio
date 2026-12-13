<script lang="ts">
	import ImageIcon from '@lucide/svelte/icons/image';

	interface Props {
		src?: string | null;
		alt: string;
		class?: string;
		eager?: boolean;
		fit?: 'cover' | 'contain';
		fallbackHint?: string;
	}

	let {
		src = null,
		alt,
		class: className = '',
		eager = false,
		fit = 'cover',
		fallbackHint = 'Screenshot unavailable \u2014 open the GitHub repository to view it.'
	}: Props = $props();

	let failed = $state(false);

	$effect(() => {
		// Reset whenever the URL changes.
		void src;
		failed = false;
	});

	function onError() {
		failed = true;
	}
</script>

{#if src && !failed}
	<img
		{src}
		{alt}
		loading={eager ? 'eager' : 'lazy'}
		onerror={onError}
		class={fit === 'contain' ? "h-auto max-h-[34rem] w-full object-contain " + className : "h-full w-full object-cover " + className}
	/>
{:else}
	<div
		role={alt ? 'img' : undefined}
		aria-label={alt ? alt : undefined}
		aria-hidden={alt ? undefined : true}
		class="flex h-full w-full flex-col items-center justify-center gap-2 bg-muted p-4 text-center text-muted-foreground {className}"
	>
		<ImageIcon class="size-8 shrink-0" aria-hidden="true" />
		<span class="text-sm font-medium text-foreground">{fallbackHint}</span>
	</div>
{/if}

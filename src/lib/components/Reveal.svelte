<script lang="ts">
	import type { Snippet } from 'svelte';
	import { prefersReducedMotion } from './motion';

	interface Props {
		class?: string;
		children?: Snippet;
	}

	let { class: className = '', children }: Props = $props();

	let el = $state<HTMLDivElement | null>(null);
	let armed = $state(false);
	let visible = $state(false);

	$effect(() => {
		if (!el) return;
		if (prefersReducedMotion()) {
			visible = true;
			return;
		}
		armed = true;
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) {
					visible = true;
					observer.disconnect();
				}
			},
			{ threshold: 0.12 }
		);
		observer.observe(el);
		return () => observer.disconnect();
	});
</script>

<div
	bind:this={el}
	class="reveal {armed ? 'reveal-armed' : ''} {visible ? 'reveal-visible' : ''} {className}"
>
	{@render children?.()}
</div>

<style>
	.reveal {
		opacity: 1;
		transform: none;
	}
	.reveal-armed {
		opacity: 0;
		transform: translateY(16px);
	}
	.reveal-armed.reveal-visible {
		opacity: 1;
		transform: translateY(0);
		transition:
			opacity 0.55s ease-out,
			transform 0.55s ease-out;
	}
	@media (prefers-reduced-motion: reduce) {
		.reveal,
		.reveal-armed,
		.reveal-armed.reveal-visible {
			opacity: 1;
			transform: none;
			transition: none;
		}
	}
</style>

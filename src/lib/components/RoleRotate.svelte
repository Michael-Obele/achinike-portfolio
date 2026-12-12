<script lang="ts">
	import { onReducedMotionChange, prefersReducedMotion } from './motion';

	interface Props {
		words: string[];
		class?: string;
	}

	let { words, class: className = '' }: Props = $props();

	let index = $state(0);
	const current = $derived(words[index] ?? words[0] ?? '');

	let reduced = $state(false);

	$effect(() => {
		reduced = prefersReducedMotion();
	});

	$effect(() => {
		return onReducedMotionChange((value) => {
			reduced = value;
		});
	});

	$effect(() => {
		if (words.length < 2 || reduced) return;
		const id = setInterval(() => {
			index = (index + 1) % words.length;
		}, 2400);
		return () => clearInterval(id);
	});
</script>

<span class="inline-block {className}" aria-label={words.join(', ')}>
	{#key current}
		<span class="role-word inline-block">{current}</span>
	{/key}
</span>

<style>
	.role-word {
		animation: role-in 0.35s ease-out both;
	}
	@keyframes role-in {
		from {
			opacity: 0;
			transform: translateY(0.35em);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.role-word {
			animation: none;
		}
	}
</style>

<script lang="ts">
	import { untrack } from 'svelte';
	import { prefersReducedMotion } from './motion';
	interface Props {
		value: number;
		suffix?: string;
		class?: string;
	}

	let { value, suffix = '', class: className = '' }: Props = $props();

	let display = $state(untrack(() => value));
	let el = $state<HTMLSpanElement | null>(null);
	let started = false;

	function animate() {
		if (started) return;
		started = true;
		if (prefersReducedMotion()) {
			display = value;
			return;
		}
		const duration = 1200;
		const startTime = performance.now();
		display = 0;
		function frame(now: number) {
			const t = Math.min(1, (now - startTime) / duration);
			const eased = 1 - Math.pow(1 - t, 3);
			display = Math.round(eased * value);
			if (t < 1) requestAnimationFrame(frame);
			else display = value;
		}
		requestAnimationFrame(frame);
	}

	$effect(() => {
		if (!el) return;
		if (prefersReducedMotion()) {
			display = value;
			return;
		}
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) {
					animate();
					observer.disconnect();
				}
			},
			{ threshold: 0.35 }
		);
		observer.observe(el);
		return () => observer.disconnect();
	});
</script>

<span bind:this={el} class={className}>{display}{suffix}</span>

<script lang="ts">
	interface Props {
		id: string;
		issues?: { message: string }[] | undefined;
	}

	let { id, issues = undefined }: Props = $props();
</script>

{#if issues}
	{#each issues as issue}
		<p {id} class="text-sm text-destructive">{issue.message}</p>
	{/each}
{/if}

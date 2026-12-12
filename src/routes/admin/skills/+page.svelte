<script lang="ts">
	import { untrack } from 'svelte';
	import { invalidateAll } from '$app/navigation';
	import { toast } from 'svelte-sonner';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import SaveIcon from '@lucide/svelte/icons/save';
	import TrashIcon from '@lucide/svelte/icons/trash';
	import { Button } from '#lib/components/ui/button';
	import { Card, CardContent, CardHeader, CardTitle } from '#lib/components/ui/card';
	import { Input } from '#lib/components/ui/input';
	import { Label } from '#lib/components/ui/label';
	import { Textarea } from '#lib/components/ui/textarea';
	import { saveSkills } from '#lib/remote/admin.remote';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	interface EditableGroup {
		title: string;
		itemsText: string;
	}

	let groups = $state<EditableGroup[]>(
		untrack(() =>
			data.skillGroups.map((group) => ({
				title: group.title,
				itemsText: group.items.join('\n')
			}))
		)
	);

	const groupsJson = $derived(
		JSON.stringify(
			groups.map((group) => ({
				title: group.title,
				items: group.itemsText
					.split('\n')
					.map((item) => item.trim())
					.filter(Boolean)
			}))
		)
	);

	function addGroup() {
		groups = [...groups, { title: '', itemsText: '' }];
	}

	function removeGroup(index: number) {
		groups = groups.filter((_, i) => i !== index);
	}

	const formError = $derived(
		(saveSkills as unknown as { error?: { message?: string } | string }).error
	);

	let handledResult: unknown = null;
	$effect(() => {
		const result = saveSkills.result;
		if (result && result !== handledResult) {
			handledResult = result;
			toast.success('Skills saved.');
			void invalidateAll();
		}
	});
</script>

<svelte:head>
	<title>Edit skills | Achinike Portfolio dashboard</title>
</svelte:head>

<Card class="border-slate-700 bg-card">
	<CardHeader>
		<CardTitle>Skill groups</CardTitle>
		<p class="text-sm text-muted-foreground">
			One group per card, one skill per line. Saving replaces every group, in this order.
		</p>
	</CardHeader>
	<CardContent>
		<form {...saveSkills} class="space-y-6">
			<input {...saveSkills.fields.groupsJson.as('hidden', groupsJson)} />

			{#each groups as group, i (i)}
				<fieldset class="space-y-4 rounded-xl border border-slate-700 p-4">
					<legend class="px-2 text-sm font-medium text-muted-foreground">
						Group {i + 1}
					</legend>
					<div class="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
						<div class="space-y-2">
							<Label for="skill-title-{i}">Group title</Label>
							<Input
								id="skill-title-{i}"
								class="min-h-11"
								placeholder="BI and reporting"
								bind:value={group.title}
							/>
						</div>
						<Button
							type="button"
							variant="outline"
							class="min-h-11"
							onclick={() => removeGroup(i)}
							aria-label="Remove group {i + 1}"
						>
							<TrashIcon data-icon="inline-start" aria-hidden="true" />
							Remove group
						</Button>
					</div>
					<div class="space-y-2">
						<Label for="skill-items-{i}">Skills (one per line)</Label>
						<Textarea
							id="skill-items-{i}"
							rows={4}
							placeholder={'Power BI Desktop\nDAX measures'}
							bind:value={group.itemsText}
						/>
					</div>
				</fieldset>
			{/each}

			{#if saveSkills.fields.groupsJson.issues()}
				{#each saveSkills.fields.groupsJson.issues()! as issue}
					<p class="text-sm text-destructive" role="alert">{issue.message}</p>
				{/each}
			{/if}

			{#if formError}
				<p role="alert" class="text-sm text-destructive">
					{typeof formError === 'string' ? formError : (formError.message ?? 'Something went wrong. Please try again.')}
				</p>
			{/if}

			<div class="flex flex-wrap gap-3">
				<Button type="button" variant="outline" class="min-h-12" onclick={addGroup}>
					<PlusIcon data-icon="inline-start" aria-hidden="true" />
					Add group
				</Button>
				<Button
					type="submit"
					disabled={saveSkills.pending > 0}
					class="min-h-12 bg-accent text-accent-foreground hover:bg-accent/85"
				>
					<SaveIcon data-icon="inline-start" aria-hidden="true" />
					{saveSkills.pending ? 'Saving…' : 'Save skills'}
				</Button>
			</div>
		</form>
	</CardContent>
</Card>

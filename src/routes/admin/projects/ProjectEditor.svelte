<script lang="ts">
	import { tick, untrack } from 'svelte';
	import { invalidateAll } from '$app/navigation';
	import { toast } from 'svelte-sonner';
	import SaveIcon from '@lucide/svelte/icons/save';
	import TrashIcon from '@lucide/svelte/icons/trash';
	import SmartImage from '#lib/components/SmartImage.svelte';
	import FieldErrors from '#lib/components/FieldErrors.svelte';
	import { Button } from '#lib/components/ui/button';
	import { Input } from '#lib/components/ui/input';
	import { Label } from '#lib/components/ui/label';
	import { Textarea } from '#lib/components/ui/textarea';
	import { deleteProject, saveProject } from '#lib/remote/admin.remote';
	import type { Project } from '#lib/server/seed';

	interface Props {
		project: Project | null;
	}

	let { project }: Props = $props();

	const form = untrack(() => (project ? saveProject.for(String(project.id)) : saveProject));
	const prefix = $derived(project ? `project-${project.id}` : 'project-new');

	untrack(() => {
  if (project) {
  	form.fields.slug.set(project.slug);
  	form.fields.title.set(project.title);
  	form.fields.summary.set(project.summary);
  	form.fields.description.set(project.description);
  	form.fields.technologies.set(project.technologies.join(', '));
  	form.fields.githubUrl.set(project.githubUrl);
  	form.fields.mediumUrl.set(project.mediumUrl ?? '');
  	form.fields.liveUrl.set(project.liveUrl ?? '');
  	form.fields.coverImageUrl.set(project.coverImageUrl);
  	form.fields.galleryUrls.set(project.galleryUrls.join('\n'));
  	form.fields.featured.set(project.featured);
  	form.fields.published.set(project.published);
  	form.fields.sortOrder.set(String(project.sortOrder));
  } else {
  	form.fields.published.set(true);
  	form.fields.featured.set(false);
  	form.fields.sortOrder.set('');
  }
	});
	let coverPreview = $state(untrack(() => project?.coverImageUrl ?? ''));
	let galleryText = $state(untrack(() => project?.galleryUrls.join('\n') ?? ''));
	const galleryLines = $derived(
		galleryText
			.split('\n')
			.map((line) => line.trim())
			.filter(Boolean)
	);
	let confirmDelete = $state(false);
	let deleting = $state(false);
	let confirmButton = $state<HTMLButtonElement | null>(null);
	let deleteButton = $state<HTMLButtonElement | null>(null);
	const formError = $derived(
		(form as unknown as { error?: { message?: string } | string }).error
	);

	let handledResult: unknown = null;
	$effect(() => {
		const result = form.result;
		if (result && result !== handledResult) {
			handledResult = result;
			toast.success(project ? 'Project saved.' : 'Project created.');
			void invalidateAll();
		}
	});

	let lastInvalidKey = '';
	$effect(() => {
		if (!form.submitted) return;
		const messages = [
			...(form.fields.title.issues() ?? []),
			...(form.fields.slug.issues() ?? []),
			...(form.fields.summary.issues() ?? []),
			...(form.fields.description.issues() ?? []),
			...(form.fields.technologies.issues() ?? []),
			...(form.fields.githubUrl.issues() ?? []),
			...(form.fields.mediumUrl.issues() ?? []),
			...(form.fields.liveUrl.issues() ?? []),
			...(form.fields.coverImageUrl.issues() ?? []),
			...(form.fields.galleryUrls.issues() ?? []),
			...(form.fields.sortOrder.issues() ?? []),
			...(form.fields.featured.issues() ?? []),
			...(form.fields.published.issues() ?? [])
		].map((issue) => issue.message);
		if (messages.length === 0) {
			lastInvalidKey = '';
			return;
		}
		const key = messages.join('|');
		if (key === lastInvalidKey) return;
		lastInvalidKey = key;
		void tick().then(() => {
			form.element?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
		});
	});

	function openConfirmDelete() {
		confirmDelete = true;
		void tick().then(() => confirmButton?.focus());
	}

	function cancelDelete() {
		confirmDelete = false;
		void tick().then(() => deleteButton?.focus());
	}

	async function removeProject() {
		if (!project) return;
		deleting = true;
		try {
			await deleteProject({ id: project.id });
			toast.success('Project deleted.');
			await invalidateAll();
		} catch {
			toast.error('Could not delete the project. The database may not be connected.');
		} finally {
			deleting = false;
			confirmDelete = false;
		}
	}
</script>

<form {...form} class="space-y-5">

	<div class="grid gap-5 sm:grid-cols-2">
		<div class="space-y-2">
			<Label for="{prefix}-title">Title</Label>
			<Input id="{prefix}-title" {...form.fields.title.as('text')} aria-invalid={form.fields.title.issues() !== undefined} aria-describedby={form.fields.title.issues() ? `${prefix}-title-errors` : undefined} class="min-h-11" />
			<FieldErrors id="{prefix}-title-errors" issues={form.fields.title.issues()} />
		</div>
		<div class="space-y-2">
			<Label for="{prefix}-slug">Slug</Label>
			<Input id="{prefix}-slug" {...form.fields.slug.as('text')} aria-invalid={form.fields.slug.issues() !== undefined} aria-describedby={form.fields.slug.issues() ? `${prefix}-slug-errors` : undefined} class="min-h-11" />
			<FieldErrors id="{prefix}-slug-errors" issues={form.fields.slug.issues()} />
		</div>
	</div>

	<div class="space-y-2">
		<Label for="{prefix}-summary">Summary</Label>
		<Textarea id="{prefix}-summary" rows={3} {...form.fields.summary.as('text')} aria-invalid={form.fields.summary.issues() !== undefined} aria-describedby={form.fields.summary.issues() ? `${prefix}-summary-errors` : undefined} />
		<FieldErrors id="{prefix}-summary-errors" issues={form.fields.summary.issues()} />
	</div>

	<div class="space-y-2">
		<Label for="{prefix}-description">Description (one point per line)</Label>
		<Textarea id="{prefix}-description" rows={4} {...form.fields.description.as('text')} aria-invalid={form.fields.description.issues() !== undefined} aria-describedby={form.fields.description.issues() ? `${prefix}-description-errors` : undefined} />
		<FieldErrors id="{prefix}-description-errors" issues={form.fields.description.issues()} />
	</div>

	<div class="space-y-2">
		<Label for="{prefix}-tech">Technologies (comma separated)</Label>
		<Input id="{prefix}-tech" {...form.fields.technologies.as('text')} aria-invalid={form.fields.technologies.issues() !== undefined} aria-describedby={form.fields.technologies.issues() ? `${prefix}-tech-errors` : undefined} class="min-h-11" />
		<FieldErrors id="{prefix}-tech-errors" issues={form.fields.technologies.issues()} />
	</div>

	<div class="grid gap-5 sm:grid-cols-2">
		<div class="space-y-2">
			<Label for="{prefix}-github">GitHub URL</Label>
			<Input id="{prefix}-github" type="url" {...form.fields.githubUrl.as('text')} aria-invalid={form.fields.githubUrl.issues() !== undefined} aria-describedby={form.fields.githubUrl.issues() ? `${prefix}-github-errors` : undefined} class="min-h-11" />
			<FieldErrors id="{prefix}-github-errors" issues={form.fields.githubUrl.issues()} />
		</div>
		<div class="space-y-2">
			<Label for="{prefix}-medium">Medium URL (optional)</Label>
			<Input id="{prefix}-medium" type="url" {...form.fields.mediumUrl.as('text')} aria-invalid={form.fields.mediumUrl.issues() !== undefined} aria-describedby={form.fields.mediumUrl.issues() ? `${prefix}-medium-errors` : undefined} class="min-h-11" />
			<FieldErrors id="{prefix}-medium-errors" issues={form.fields.mediumUrl.issues()} />
		</div>
	</div>

	<div class="space-y-2">
		<Label for="{prefix}-live">Live dashboard URL (optional)</Label>
		<Input id="{prefix}-live" type="url" {...form.fields.liveUrl.as('text')} aria-invalid={form.fields.liveUrl.issues() !== undefined} aria-describedby={form.fields.liveUrl.issues() ? `${prefix}-live-errors` : undefined} class="min-h-11" />
		<FieldErrors id="{prefix}-live-errors" issues={form.fields.liveUrl.issues()} />
	</div>

	<div class="space-y-2">
		<Label for="{prefix}-cover">Cover image URL</Label>
		<Input
			id="{prefix}-cover"
			type="url"
			{...form.fields.coverImageUrl.as('text')} aria-invalid={form.fields.coverImageUrl.issues() !== undefined} aria-describedby={form.fields.coverImageUrl.issues() ? `${prefix}-cover-errors` : undefined}
			class="min-h-11"
			oninput={(event) => (coverPreview = event.currentTarget.value)}
		/>
		<FieldErrors id="{prefix}-cover-errors" issues={form.fields.coverImageUrl.issues()} />
		{#if coverPreview}
			<div class="aspect-[16/10] w-full max-w-md overflow-hidden rounded-xl border border-slate-700 bg-slate-900">
				<SmartImage src={coverPreview} alt="" fallbackHint="Check the image URL — preview unavailable." />
			</div>
		{/if}
	</div>

	<div class="space-y-2">
		<Label for="{prefix}-gallery">Gallery image URLs (one per line)</Label>
		<Textarea id="{prefix}-gallery" rows={5} {...form.fields.galleryUrls.as('text')} aria-invalid={form.fields.galleryUrls.issues() !== undefined} aria-describedby={form.fields.galleryUrls.issues() ? `${prefix}-gallery-errors` : undefined} oninput={(event) => (galleryText = event.currentTarget.value)} />
		<FieldErrors id="{prefix}-gallery-errors" issues={form.fields.galleryUrls.issues()} />
		{#if galleryLines.length > 0}
			<div class="flex flex-wrap gap-3">
				{#each galleryLines as url, i (url + i)}
					<div class="h-20 w-32 overflow-hidden rounded-lg border border-slate-700 bg-slate-900">
						<SmartImage src={url} alt="" fallbackHint="Check the image URL — preview unavailable." />
					</div>
				{/each}
			</div>
		{/if}
	</div>

	<div class="flex flex-wrap items-end gap-6">
		<div class="space-y-2">
			<Label for="{prefix}-sort">Sort order</Label>
			<Input id="{prefix}-sort" inputmode="numeric" {...form.fields.sortOrder.as('text')} aria-invalid={form.fields.sortOrder.issues() !== undefined} aria-describedby={form.fields.sortOrder.issues() ? `${prefix}-sort-errors` : undefined} class="min-h-11 w-28" />
			<FieldErrors id="{prefix}-sort-errors" issues={form.fields.sortOrder.issues()} />
		</div>
		<label class="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium" for="{prefix}-featured">
			<input id="{prefix}-featured" class="size-5 accent-emerald-500" {...form.fields.featured.as('checkbox')} aria-invalid={form.fields.featured.issues() !== undefined} aria-describedby={form.fields.featured.issues() ? `${prefix}-featured-errors` : undefined} />
			Featured
		</label>
		<FieldErrors id="{prefix}-featured-errors" issues={form.fields.featured.issues()} />
		<label class="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium" for="{prefix}-published">
			<input id="{prefix}-published" class="size-5 accent-emerald-500" {...form.fields.published.as('checkbox')} aria-invalid={form.fields.published.issues() !== undefined} aria-describedby={form.fields.published.issues() ? `${prefix}-published-errors` : undefined} />
			Published
		</label>
		<FieldErrors id="{prefix}-published-errors" issues={form.fields.published.issues()} />
	</div>

	{#if formError}
		<p role="alert" class="text-sm text-destructive">
			{typeof formError === 'string' ? formError : (formError.message ?? 'Something went wrong. Please try again.')}
		</p>
	{/if}

	<div class="flex flex-wrap items-center gap-3">
		<Button type="submit" disabled={form.pending > 0} class="min-h-12 bg-accent text-accent-foreground hover:bg-accent/85">
			<SaveIcon data-icon="inline-start" aria-hidden="true" />
			{form.pending ? 'Saving…' : project ? 'Save project' : 'Add project'}
		</Button>

		{#if project}
			{#if confirmDelete}
				<span class="text-sm text-muted-foreground">Delete this project?</span>
				<Button bind:ref={confirmButton} variant="destructive" class="min-h-12" disabled={deleting} aria-label="Confirm delete" onclick={removeProject}>>
					<TrashIcon data-icon="inline-start" aria-hidden="true" />
					{deleting ? 'Deleting…' : 'Confirm delete'}
				</Button>
				<Button variant="outline" class="min-h-12" disabled={deleting} onclick={cancelDelete}>
					Cancel
				</Button>
			{:else}
				<Button bind:ref={deleteButton} variant="destructive" class="min-h-12" aria-label="Delete project" onclick={openConfirmDelete}>
					<TrashIcon data-icon="inline-start" aria-hidden="true" />
					Delete project
				</Button>
			{/if}
		{/if}
	</div>
</form>

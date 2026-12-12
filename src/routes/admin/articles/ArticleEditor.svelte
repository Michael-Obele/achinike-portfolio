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
	import { deleteArticle, saveArticle } from '#lib/remote/admin.remote';
	import type { Article } from '#lib/server/seed';

	interface Props {
		article: Article | null;
	}

	let { article }: Props = $props();

	const form = untrack(() => (article ? saveArticle.for(String(article.id)) : saveArticle));
	const prefix = $derived(article ? `article-${article.id}` : 'article-new');

	untrack(() => {
  if (article) {
  	form.fields.title.set(article.title);
  	form.fields.excerpt.set(article.excerpt);
  	form.fields.url.set(article.url);
  	form.fields.source.set(article.source);
  	form.fields.imageUrl.set(article.imageUrl ?? '');
  	form.fields.publishedOn.set(article.publishedOn ?? '');
  	form.fields.sortOrder.set(String(article.sortOrder));
  	form.fields.published.set(article.published);
  } else {
  	form.fields.published.set(true);
  	form.fields.sortOrder.set('');
  }
	});
	let imagePreview = $state(untrack(() => article?.imageUrl ?? ''));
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
			toast.success(article ? 'Article saved.' : 'Article created.');
			void invalidateAll();
		}
	});

	let lastInvalidKey = '';
	$effect(() => {
		if (!form.submitted) return;
		const messages = [
			...(form.fields.title.issues() ?? []),
			...(form.fields.excerpt.issues() ?? []),
			...(form.fields.url.issues() ?? []),
			...(form.fields.source.issues() ?? []),
			...(form.fields.imageUrl.issues() ?? []),
			...(form.fields.publishedOn.issues() ?? []),
			...(form.fields.sortOrder.issues() ?? []),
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

	async function removeArticle() {
		if (!article) return;
		deleting = true;
		try {
			await deleteArticle({ id: article.id });
			toast.success('Article deleted.');
			await invalidateAll();
		} catch {
			toast.error('Could not delete the article. The database may not be connected.');
		} finally {
			deleting = false;
			confirmDelete = false;
		}
	}
</script>

<form {...form} class="space-y-5">

	<div class="space-y-2">
		<Label for="{prefix}-title">Title</Label>
		<Input id="{prefix}-title" {...form.fields.title.as('text')} aria-invalid={form.fields.title.issues() !== undefined} aria-describedby={form.fields.title.issues() ? `${prefix}-title-errors` : undefined} class="min-h-11" />
		<FieldErrors id="{prefix}-title-errors" issues={form.fields.title.issues()} />
	</div>

	<div class="space-y-2">
		<Label for="{prefix}-excerpt">Excerpt</Label>
		<Textarea id="{prefix}-excerpt" rows={3} {...form.fields.excerpt.as('text')} aria-invalid={form.fields.excerpt.issues() !== undefined} aria-describedby={form.fields.excerpt.issues() ? `${prefix}-excerpt-errors` : undefined} />
		<FieldErrors id="{prefix}-excerpt-errors" issues={form.fields.excerpt.issues()} />
	</div>

	<div class="grid gap-5 sm:grid-cols-2">
		<div class="space-y-2">
			<Label for="{prefix}-url">Article URL</Label>
			<Input id="{prefix}-url" type="url" {...form.fields.url.as('text')} aria-invalid={form.fields.url.issues() !== undefined} aria-describedby={form.fields.url.issues() ? `${prefix}-url-errors` : undefined} class="min-h-11" />
			<FieldErrors id="{prefix}-url-errors" issues={form.fields.url.issues()} />
		</div>
		<div class="space-y-2">
			<Label for="{prefix}-source">Source</Label>
			<Input id="{prefix}-source" {...form.fields.source.as('text')} aria-invalid={form.fields.source.issues() !== undefined} aria-describedby={form.fields.source.issues() ? `${prefix}-source-errors` : undefined} class="min-h-11" placeholder="Medium" />
			<FieldErrors id="{prefix}-source-errors" issues={form.fields.source.issues()} />
		</div>
	</div>

	<div class="space-y-2">
		<Label for="{prefix}-image">Image URL (optional)</Label>
		<Input
			id="{prefix}-image"
			type="url"
			{...form.fields.imageUrl.as('text')} aria-invalid={form.fields.imageUrl.issues() !== undefined} aria-describedby={form.fields.imageUrl.issues() ? `${prefix}-image-errors` : undefined}
			class="min-h-11"
			oninput={(event) => (imagePreview = event.currentTarget.value)}
		/>
		<FieldErrors id="{prefix}-image-errors" issues={form.fields.imageUrl.issues()} />
		{#if imagePreview}
			<div class="aspect-[16/9] w-full max-w-md overflow-hidden rounded-xl border border-slate-700 bg-slate-900">
				<SmartImage src={imagePreview} alt="" fallbackHint="Check the image URL — preview unavailable." />
			</div>
		{/if}
	</div>

	<div class="flex flex-wrap items-end gap-6">
		<div class="space-y-2">
			<Label for="{prefix}-date">Published on (optional)</Label>
			<Input id="{prefix}-date" type="date" {...form.fields.publishedOn.as('text')} aria-invalid={form.fields.publishedOn.issues() !== undefined} aria-describedby={form.fields.publishedOn.issues() ? `${prefix}-date-errors` : undefined} class="min-h-11 w-44" />
			<FieldErrors id="{prefix}-date-errors" issues={form.fields.publishedOn.issues()} />
		</div>
		<div class="space-y-2">
			<Label for="{prefix}-sort">Sort order</Label>
			<Input id="{prefix}-sort" inputmode="numeric" {...form.fields.sortOrder.as('text')} aria-invalid={form.fields.sortOrder.issues() !== undefined} aria-describedby={form.fields.sortOrder.issues() ? `${prefix}-sort-errors` : undefined} class="min-h-11 w-28" />
			<FieldErrors id="{prefix}-sort-errors" issues={form.fields.sortOrder.issues()} />
		</div>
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
			{form.pending ? 'Saving…' : article ? 'Save article' : 'Add article'}
		</Button>

		{#if article}
			{#if confirmDelete}
				<span class="text-sm text-muted-foreground">Delete this article?</span>
				<Button bind:ref={confirmButton} variant="destructive" class="min-h-12" disabled={deleting} aria-label="Confirm delete" onclick={removeArticle}>>
					<TrashIcon data-icon="inline-start" aria-hidden="true" />
					{deleting ? 'Deleting…' : 'Confirm delete'}
				</Button>
				<Button variant="outline" class="min-h-12" disabled={deleting} onclick={cancelDelete}>
					Cancel
				</Button>
			{:else}
				<Button bind:ref={deleteButton} variant="destructive" class="min-h-12" aria-label="Delete article" onclick={openConfirmDelete}>
					<TrashIcon data-icon="inline-start" aria-hidden="true" />
					Delete article
				</Button>
			{/if}
		{/if}
	</div>
</form>

<script lang="ts">
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import { Badge } from '#lib/components/ui/badge';
	import { Card, CardContent, CardHeader, CardTitle } from '#lib/components/ui/card';
	import {
		Table,
		TableBody,
		TableCell,
		TableHead,
		TableHeader,
		TableRow
	} from '#lib/components/ui/table';
	import ArticleEditor from './ArticleEditor.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Edit articles | Achinike Portfolio dashboard</title>
</svelte:head>

<Card class="border-slate-700 bg-card">
	<CardHeader>
		<CardTitle>Articles</CardTitle>
		<p class="text-sm text-muted-foreground">
			The Articles section stays hidden on the public site while this list is empty.
		</p>
	</CardHeader>
	<CardContent class="space-y-8">
		<details class="rounded-xl border border-slate-700 p-4">
			<summary class="flex min-h-11 cursor-pointer list-none items-center gap-2 font-medium">
				<PlusIcon class="size-5 text-accent" aria-hidden="true" />
				Add a new article
				<ChevronDownIcon class="ml-auto size-5 text-muted-foreground" aria-hidden="true" />
			</summary>
			<div class="mt-5">
				<ArticleEditor article={null} />
			</div>
		</details>

		{#if data.articles.length === 0}
			<p class="text-muted-foreground">No articles yet. Add the first one above.</p>
		{:else}
			<div class="overflow-x-auto">
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Title</TableHead>
							<TableHead>Source</TableHead>
							<TableHead>Published on</TableHead>
							<TableHead>Status</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{#each data.articles as article (article.id)}
							<TableRow>
								<TableCell class="font-medium">{article.title}</TableCell>
								<TableCell>{article.source}</TableCell>
								<TableCell>{article.publishedOn ?? '—'}</TableCell>
								<TableCell>
									<Badge variant={article.published ? 'secondary' : 'outline'}>
										{article.published ? 'Published' : 'Draft'}
									</Badge>
								</TableCell>
							</TableRow>
						{/each}
					</TableBody>
				</Table>
			</div>

			<div class="space-y-4">
				{#each data.articles as article (article.id)}
					<details class="rounded-xl border border-slate-700 p-4">
						<summary class="flex min-h-11 cursor-pointer list-none items-center gap-2 font-medium">
							<span>{article.title}</span>
							<Badge variant={article.published ? 'secondary' : 'outline'}>
								{article.published ? 'Published' : 'Draft'}
							</Badge>
							<ChevronDownIcon class="ml-auto size-5 text-muted-foreground" aria-hidden="true" />
						</summary>
						<div class="mt-5">
							<ArticleEditor {article} />
						</div>
					</details>
				{/each}
			</div>
		{/if}
	</CardContent>
</Card>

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
	import ProjectEditor from './ProjectEditor.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Edit projects | Achinike Portfolio dashboard</title>
</svelte:head>

<Card class="border-slate-700 bg-card">
	<CardHeader>
		<CardTitle>Projects</CardTitle>
		<p class="text-sm text-muted-foreground">
			Images are links, never uploads. Paste a URL and check the preview. One gallery URL per line.
		</p>
	</CardHeader>
	<CardContent class="space-y-8">
		<details class="rounded-xl border border-slate-700 p-4">
			<summary class="flex min-h-11 cursor-pointer list-none items-center gap-2 font-medium">
				<PlusIcon class="size-5 text-accent" aria-hidden="true" />
				Add a new project
				<ChevronDownIcon class="ml-auto size-5 text-muted-foreground" aria-hidden="true" />
			</summary>
			<div class="mt-5">
				<ProjectEditor project={null} />
			</div>
		</details>

		{#if data.projects.length === 0}
			<p class="text-muted-foreground">No projects yet. Add the first one above.</p>
		{:else}
			<div class="overflow-x-auto">
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Title</TableHead>
							<TableHead>Slug</TableHead>
							<TableHead>Featured</TableHead>
							<TableHead>Published</TableHead>
							<TableHead>Sort</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{#each data.projects as project (project.id)}
							<TableRow>
								<TableCell class="font-medium">{project.title}</TableCell>
								<TableCell class="font-mono text-xs">{project.slug}</TableCell>
								<TableCell>
									<Badge variant={project.featured ? 'default' : 'outline'}>
										{project.featured ? 'Featured' : 'Standard'}
									</Badge>
								</TableCell>
								<TableCell>
									<Badge variant={project.published ? 'secondary' : 'outline'}>
										{project.published ? 'Published' : 'Draft'}
									</Badge>
								</TableCell>
								<TableCell>{project.sortOrder}</TableCell>
							</TableRow>
						{/each}
					</TableBody>
				</Table>
			</div>

			<div class="space-y-4">
				{#each data.projects as project (project.id)}
					<details class="rounded-xl border border-slate-700 p-4">
						<summary class="flex min-h-11 cursor-pointer list-none items-center gap-2 font-medium">
							<span>{project.title}</span>
							<Badge variant={project.published ? 'secondary' : 'outline'}>
								{project.published ? 'Published' : 'Draft'}
							</Badge>
							<ChevronDownIcon class="ml-auto size-5 text-muted-foreground" aria-hidden="true" />
						</summary>
						<div class="mt-5">
							<ProjectEditor {project} />
						</div>
					</details>
				{/each}
			</div>
		{/if}
	</CardContent>
</Card>

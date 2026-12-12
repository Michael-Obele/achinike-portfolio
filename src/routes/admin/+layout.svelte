<script lang="ts">
	import { goto } from '$app/navigation';
	import BookOpenIcon from '@lucide/svelte/icons/book-open';
	import DatabaseIcon from '@lucide/svelte/icons/database';
	import FileTextIcon from '@lucide/svelte/icons/file-text';
	import FolderGitIcon from '@lucide/svelte/icons/folder-git';
	import LayoutDashboardIcon from '@lucide/svelte/icons/layout-dashboard';
	import ShieldIcon from '@lucide/svelte/icons/shield';
	import { authClient } from '#lib/auth-client';
	import { Button } from '#lib/components/ui/button';
	import { Separator } from '#lib/components/ui/separator';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	const links = [
		{ href: '/admin', label: 'Overview', icon: LayoutDashboardIcon },
		{ href: '/admin/profile', label: 'Profile', icon: ShieldIcon },
		{ href: '/admin/projects', label: 'Projects', icon: FolderGitIcon },
		{ href: '/admin/articles', label: 'Articles', icon: FileTextIcon },
		{ href: '/admin/skills', label: 'Skills', icon: DatabaseIcon }
	];

	async function signOut() {
		await authClient.signOut();
		await goto('/login');
	}
</script>

<div class="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<div>
			<h1 class="flex items-center gap-2 text-2xl font-bold">
				<ShieldIcon class="size-6 text-accent" aria-hidden="true" />
				Portfolio dashboard
			</h1>
			<p class="mt-1 text-sm text-muted-foreground">
				{#if data.source === 'db'}
					Connected to the database. Edits save and appear on the public site.
				{:else}
					Seed mode. Connect Neon to save edits.
				{/if}
			</p>
		</div>
		<div class="flex flex-wrap gap-2">
			<Button variant="outline" href="/" class="min-h-11">
				<BookOpenIcon data-icon="inline-start" aria-hidden="true" />
				Public site
			</Button>
			{#if data.source === 'db' && data.session}
				<Button variant="outline" onclick={signOut} class="min-h-11">Sign out</Button>
			{/if}
		</div>
	</div>

	{#if data.source === 'seed'}
		<div
			class="mt-6 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm leading-relaxed"
			role="status"
		>
			<p class="font-medium text-foreground">Seed mode: database not connected</p>
			<p class="mt-1 text-muted-foreground">
				The dashboard is browsable, but saving is disabled until DATABASE_URL points at a
				real Neon database and the owner account is seeded. Public pages serve built-in
				seed content meanwhile.
			</p>
		</div>
	{/if}

	<nav class="mt-6 flex flex-wrap gap-2" aria-label="Dashboard">
		{#each links as link}
			<Button variant="outline" href={link.href} class="min-h-11">
				<link.icon data-icon="inline-start" aria-hidden="true" />
				{link.label}
			</Button>
		{/each}
	</nav>

	<Separator class="my-8" />

	{@render children()}
</div>

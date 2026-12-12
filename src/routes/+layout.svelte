<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import BookOpenIcon from '@lucide/svelte/icons/book-open';
	import FolderGitIcon from '@lucide/svelte/icons/folder-git';
	import MailIcon from '@lucide/svelte/icons/mail';
	import MenuIcon from '@lucide/svelte/icons/menu';
	import XIcon from '@lucide/svelte/icons/x';
	import { Button } from '#lib/components/ui/button';
	import { Toaster } from '#lib/components/ui/sonner';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	const profile = $derived(data.site.profile);
	const pathname = $derived(page.url.pathname);
	const hideChrome = $derived(
		pathname.startsWith('/admin') || pathname.startsWith('/login')
	);

	let menuOpen = $state(false);

	const navLinks = $derived([
		{ href: '#work', label: 'Work' },
		{ href: '#skills', label: 'Skills' },
		{ href: '#experience', label: 'Experience' },
		...(data.site.articles.length > 0
			? [{ href: '#articles', label: 'Articles' }]
			: []),
		{ href: '#contact', label: 'Contact' }
	]);
</script>

<Toaster position="top-center" richColors />

{#if !hideChrome}
	<header
		class="sticky top-0 z-40 border-b border-slate-800 bg-background/90 backdrop-blur"
	>
		<div class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
			<a href="#top" class="flex min-h-11 items-center gap-2 font-semibold text-foreground">
				<span
					class="flex size-9 items-center justify-center rounded-lg bg-accent font-mono text-sm font-bold text-accent-foreground"
					aria-hidden="true"
				>
					A
				</span>
				<span class="max-w-44 truncate sm:max-w-none">{profile.name}</span>
			</a>

			<nav class="hidden items-center gap-1 md:flex" aria-label="Primary">
				{#each navLinks as link}
					<Button variant="ghost" href={link.href} class="min-h-11">{link.label}</Button>
				{/each}
				<Button
					variant="outline"
					href={profile.githubUrl}
					target="_blank"
					rel="noreferrer"
					class="min-h-11"
				>
					<FolderGitIcon data-icon="inline-start" aria-hidden="true" />
					GitHub
				</Button>
				{#if profile.mediumUrl}
					<Button
						variant="outline"
						href={profile.mediumUrl}
						target="_blank"
						rel="noreferrer"
						class="min-h-11"
					>
						<BookOpenIcon data-icon="inline-start" aria-hidden="true" />
						Medium
					</Button>
				{/if}
			</nav>

			<Button
				variant="ghost"
				size="icon"
				class="min-h-11 min-w-11 md:hidden"
				aria-label={menuOpen ? 'Close menu' : 'Open menu'}
				aria-expanded={menuOpen}
				onclick={() => (menuOpen = !menuOpen)}
			>
				{#if menuOpen}
					<XIcon aria-hidden="true" />
				{:else}
					<MenuIcon aria-hidden="true" />
				{/if}
			</Button>
		</div>

		{#if menuOpen}
			<nav
				class="border-t border-slate-800 bg-background px-4 py-3 md:hidden"
				aria-label="Mobile"
			>
				<div class="flex flex-col gap-1">
					{#each navLinks as link}
						<Button
							variant="ghost"
							href={link.href}
							class="min-h-11 justify-start"
							onclick={() => (menuOpen = false)}>{link.label}</Button
						>
					{/each}
					<Button
						variant="outline"
						href={profile.githubUrl}
						target="_blank"
						rel="noreferrer"
						class="min-h-11 justify-start"
					>
						<FolderGitIcon data-icon="inline-start" aria-hidden="true" />
						GitHub
					</Button>
					{#if profile.mediumUrl}
						<Button
							variant="outline"
							href={profile.mediumUrl}
							target="_blank"
							rel="noreferrer"
							class="min-h-11 justify-start"
						>
							<BookOpenIcon data-icon="inline-start" aria-hidden="true" />
							Medium
						</Button>
					{/if}
				</div>
			</nav>
		{/if}
	</header>
{/if}

{@render children()}

{#if !hideChrome}
	<footer class="border-t border-slate-800">
		<div
			class="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:px-6"
		>
			<p>
				<span class="font-medium text-foreground">{profile.name}</span> · {profile.roleLines[0]} ·
				{profile.availability}
			</p>
			<div class="flex flex-wrap gap-2">
				<Button variant="ghost" href={`mailto:${profile.email}`} class="min-h-11">
					<MailIcon data-icon="inline-start" aria-hidden="true" />
					{profile.email}
				</Button>
				<Button
					variant="ghost"
					href={profile.githubUrl}
					target="_blank"
					rel="noreferrer"
					class="min-h-11"
				>
					<FolderGitIcon data-icon="inline-start" aria-hidden="true" />
					GitHub
				</Button>
			</div>
		</div>
	</footer>
{/if}

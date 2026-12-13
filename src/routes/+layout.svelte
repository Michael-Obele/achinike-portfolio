<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import ArrowUpRightIcon from '@lucide/svelte/icons/arrow-up-right';
	import BookOpenIcon from '@lucide/svelte/icons/book-open';
	import FolderGitIcon from '@lucide/svelte/icons/folder-git';
	import MailIcon from '@lucide/svelte/icons/mail';
	import MenuIcon from '@lucide/svelte/icons/menu';
	import XIcon from '@lucide/svelte/icons/x';
	import { Toaster } from '#lib/components/ui/sonner';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	const profile = $derived(data.site.profile);
	const pathname = $derived(page.url.pathname);
	const hideChrome = $derived(
		pathname.startsWith('/admin') || pathname.startsWith('/login')
	);

	let menuOpen = $state(false);
	let activeSection = $state('');

	const navLinks = $derived([
		{ href: '#work', label: 'Work' },
		{ href: '#skills', label: 'Skills' },
		{ href: '#experience', label: 'Experience' },
		...(data.site.articles.length > 0
			? [{ href: '#articles', label: 'Articles' }]
			: []),
		{ href: '#contact', label: 'Contact' }
	]);

	$effect(() => {
		if (hideChrome) return;
		const sections = navLinks
			.map((link) => document.getElementById(link.href.slice(1)))
			.filter((el): el is HTMLElement => el !== null);
		if (sections.length === 0) return;
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) activeSection = entry.target.id;
				}
			},
			{ rootMargin: '-40% 0px -55% 0px' }
		);
		sections.forEach((section) => observer.observe(section));
		return () => observer.disconnect();
	});

	function navClass(href: string): string {
		const active = activeSection === href.slice(1);
		return `inline-flex min-h-11 items-center px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
			active
				? 'font-semibold text-foreground underline decoration-accent decoration-2 underline-offset-8'
				: 'text-muted-foreground hover:text-foreground'
		}`;
	}
</script>

<Toaster position="top-center" richColors />

{#if !hideChrome}
	<a
		href="#content"
		class="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-md focus:bg-foreground focus:px-4 focus:text-background"
	>
		Skip to content
	</a>

	<header id="top" class="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
		<div class="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
			<a
				href="#top"
				class="flex min-h-11 items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
			>
				<span class="font-serif text-2xl font-semibold leading-none text-foreground" aria-hidden="true">A</span>
				<span class="max-w-44 truncate font-serif text-lg font-semibold text-foreground sm:max-w-none">{profile.name}</span>
			</a>

			<nav class="hidden items-center gap-1 md:flex" aria-label="Primary">
				{#each navLinks as link}
					<a
						href={link.href}
						class={navClass(link.href)}
						aria-current={activeSection === link.href.slice(1) ? 'page' : undefined}
					>
						{link.label}
					</a>
				{/each}
				<a
					href={profile.githubUrl}
					target="_blank"
					rel="noreferrer"
					class="inline-flex min-h-11 items-center gap-1.5 px-3 text-sm font-medium text-foreground transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
				>
					<FolderGitIcon class="size-4" aria-hidden="true" />
					GitHub
					<ArrowUpRightIcon class="size-3.5" aria-hidden="true" />
				</a>
				{#if profile.mediumUrl}
					<a
						href={profile.mediumUrl}
						target="_blank"
						rel="noreferrer"
						class="inline-flex min-h-11 items-center gap-1.5 px-3 text-sm font-medium text-foreground transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
					>
						<BookOpenIcon class="size-4" aria-hidden="true" />
						Medium
						<ArrowUpRightIcon class="size-3.5" aria-hidden="true" />
					</a>
				{/if}
			</nav>

			<button
				type="button"
				class="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:hidden"
				aria-label={menuOpen ? 'Close menu' : 'Open menu'}
				aria-expanded={menuOpen}
				onclick={() => (menuOpen = !menuOpen)}
			>
				{#if menuOpen}
					<XIcon class="size-5" aria-hidden="true" />
				{:else}
					<MenuIcon class="size-5" aria-hidden="true" />
				{/if}
			</button>
		</div>

		{#if menuOpen}
			<nav class="border-t border-border bg-background px-4 py-3 md:hidden" aria-label="Mobile">
				<div class="flex flex-col gap-1">
					{#each navLinks as link}
						<a
							href={link.href}
							class={navClass(link.href)}
							aria-current={activeSection === link.href.slice(1) ? 'page' : undefined}
							onclick={() => (menuOpen = false)}
						>
							{link.label}
						</a>
					{/each}
					<a
						href={profile.githubUrl}
						target="_blank"
						rel="noreferrer"
						class="inline-flex min-h-11 items-center gap-1.5 px-3 text-sm font-medium text-foreground transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
					>
						<FolderGitIcon class="size-4" aria-hidden="true" />
						GitHub
						<ArrowUpRightIcon class="size-3.5" aria-hidden="true" />
					</a>
					{#if profile.mediumUrl}
						<a
							href={profile.mediumUrl}
							target="_blank"
							rel="noreferrer"
							class="inline-flex min-h-11 items-center gap-1.5 px-3 text-sm font-medium text-foreground transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
						>
							<BookOpenIcon class="size-4" aria-hidden="true" />
							Medium
							<ArrowUpRightIcon class="size-3.5" aria-hidden="true" />
						</a>
					{/if}
				</div>
			</nav>
		{/if}
	</header>
{/if}

{@render children()}

{#if !hideChrome}
	<footer class="border-t border-border">
		<div class="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-4 px-4 py-10 sm:flex-row sm:items-center sm:px-6">
			<p class="text-sm text-muted-foreground">
				<span class="font-serif text-base font-semibold text-foreground">{profile.name}</span>
				<span aria-hidden="true"> · </span>
				{profile.roleLines.join(' · ')}
			</p>
			<div class="flex flex-wrap items-center gap-x-6 gap-y-1">
				<a
					href={`mailto:${profile.email}`}
					class="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-foreground underline-offset-4 transition-colors hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
				>
					<MailIcon class="size-4" aria-hidden="true" />
					{profile.email}
				</a>
				<a
					href={profile.githubUrl}
					target="_blank"
					rel="noreferrer"
					class="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-foreground underline-offset-4 transition-colors hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
				>
					<FolderGitIcon class="size-4" aria-hidden="true" />
					GitHub
					<ArrowUpRightIcon class="size-3.5" aria-hidden="true" />
				</a>
				{#if profile.mediumUrl}
					<a
						href={profile.mediumUrl}
						target="_blank"
						rel="noreferrer"
						class="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-foreground transition-colors hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
					>
						<BookOpenIcon class="size-4" aria-hidden="true" />
						Medium
						<ArrowUpRightIcon class="size-3.5" aria-hidden="true" />
					</a>
				{/if}
			</div>
		</div>
	</footer>
{/if}
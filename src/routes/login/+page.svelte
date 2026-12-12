<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import ShieldIcon from '@lucide/svelte/icons/shield';
	import { authClient } from '#lib/auth-client';
	import { Button } from '#lib/components/ui/button';
	import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '#lib/components/ui/card';
	import { Input } from '#lib/components/ui/input';
	import { Label } from '#lib/components/ui/label';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let email = $state('');
	let password = $state('');
	let errorMessage = $state<string | null>(null);
	let pending = $state(false);

	const next = $derived.by(() => {
		const raw = page.url.searchParams.get('next') ?? '/admin';
		return raw.startsWith('/admin') ? raw : '/admin';
	});

	async function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		errorMessage = null;
		pending = true;
		try {
			const result = await authClient.signIn.email({ email, password });
			if (result.error) {
				errorMessage = 'Sign-in failed. Check your email and password, then try again.';
				return;
			}
			await goto(next);
		} catch {
			errorMessage = 'Sign-in failed. Check your email and password, then try again.';
		} finally {
			pending = false;
		}
	}
</script>

<svelte:head>
	<title>Sign in | Achinike Portfolio dashboard</title>
</svelte:head>

<main class="mx-auto flex min-h-[70vh] w-full max-w-md items-center px-4 py-16 sm:px-6">
	<Card class="w-full border-slate-700 bg-card">
		<CardHeader>
			<CardTitle class="flex items-center gap-2">
				<ShieldIcon class="size-5 text-accent" aria-hidden="true" />
				Dashboard sign in
			</CardTitle>
			<CardDescription>One owner account. Public sign-up is disabled.</CardDescription>
		</CardHeader>
		<CardContent>
			{#if !data.dbConnected}
				<div class="mb-5 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm leading-relaxed" role="status">
					<p class="font-medium text-foreground">Seed mode: database not connected</p>
					<p class="mt-1 text-muted-foreground">
						Sign-in is unavailable until a real DATABASE_URL is set. The public site is
						serving built-in seed content and every page keeps working.
					</p>
				</div>
			{:else if !data.authConfigured}
				<div class="mb-5 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm leading-relaxed" role="status">
					<p class="font-medium text-foreground">Database connected, sign-in not configured yet</p>
					<p class="mt-1 text-muted-foreground">
						Set BETTER_AUTH_SECRET (32+ characters), ADMIN_EMAIL and ADMIN_PASSWORD in
						.env, then run bun run seed to create the owner account. In production,
						BETTER_AUTH_URL must be its public https:// origin. The public site
						is serving live database content meanwhile.
					</p>
				</div>
			{:else if !data.hasOwner}
				<div class="mb-5 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm leading-relaxed" role="status">
					<p class="font-medium text-foreground">Owner account not created yet</p>
					<p class="mt-1 text-muted-foreground">
						Run bun run seed with real ADMIN_EMAIL and ADMIN_PASSWORD values in .env to
						create the owner account, then reload this page.
					</p>
				</div>
			{/if}

			<form onsubmit={handleSubmit} class="space-y-5" novalidate={false}>
				<div class="space-y-2">
					<Label for="login-email">Email</Label>
					<Input
						id="login-email"
						name="email"
						type="email"
						autocomplete="username"
						required
						bind:value={email}
						disabled={!data.dbConnected || !data.authConfigured || !data.hasOwner || pending}
						placeholder="owner@example.com"
						class="min-h-11"
					/>
				</div>
				<div class="space-y-2">
					<Label for="login-password">Password</Label>
					<Input
						id="login-password"
						name="password"
						type="password"
						autocomplete="current-password"
						required
						bind:value={password}
						disabled={!data.dbConnected || !data.authConfigured || !data.hasOwner || pending}
						class="min-h-11"
					/>
				</div>

				{#if errorMessage}
					<p class="text-sm font-medium text-destructive" role="alert">{errorMessage}</p>
				{/if}

				<Button
					type="submit"
					class="min-h-12 w-full bg-accent text-accent-foreground hover:bg-accent/85"
					disabled={!data.dbConnected || !data.authConfigured || !data.hasOwner || pending}
				>
					{pending ? 'Signing in…' : 'Sign in'}
				</Button>
			</form>

			<p class="mt-5 text-center">
				<a href="/" class="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
					Back to the public site
				</a>
			</p>
		</CardContent>
	</Card>
</main>

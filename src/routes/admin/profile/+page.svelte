<script lang="ts">
	import { tick, untrack } from 'svelte';
	import { invalidateAll } from '$app/navigation';
	import { toast } from 'svelte-sonner';
	import { Button } from '#lib/components/ui/button';
	import { Card, CardContent, CardHeader, CardTitle } from '#lib/components/ui/card';
	import { Input } from '#lib/components/ui/input';
	import { Label } from '#lib/components/ui/label';
	import { Textarea } from '#lib/components/ui/textarea';
	import FieldErrors from '#lib/components/FieldErrors.svelte';
	import { saveProfile } from '#lib/remote/admin.remote';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const profile = untrack(() => data.profile);

	saveProfile.fields.name.set(profile.name);
	saveProfile.fields.roleLines.set(profile.roleLines.join('\n'));
	saveProfile.fields.headline.set(profile.headline);
	saveProfile.fields.summary.set(profile.summary);
	saveProfile.fields.email.set(profile.email);
	saveProfile.fields.githubUrl.set(profile.githubUrl);
	saveProfile.fields.mediumUrl.set(profile.mediumUrl ?? '');
	saveProfile.fields.availability.set(profile.availability);
	saveProfile.fields.experience.set(profile.experience.join('\n'));
	saveProfile.fields.education.set(profile.education.join('\n'));
	saveProfile.fields.strengths.set(profile.strengths.join('\n'));

	const formError = $derived(
		(saveProfile as unknown as { error?: { message?: string } | string }).error
	);

	let handledResult: unknown = null;
	$effect(() => {
		const result = saveProfile.result;
		if (result && result !== handledResult) {
			handledResult = result;
			toast.success('Profile saved.');
			void invalidateAll();
		}
	});

	let lastInvalidKey = '';
	$effect(() => {
		if (!saveProfile.submitted) return;
		const messages = [
			...(saveProfile.fields.name.issues() ?? []),
			...(saveProfile.fields.roleLines.issues() ?? []),
			...(saveProfile.fields.headline.issues() ?? []),
			...(saveProfile.fields.summary.issues() ?? []),
			...(saveProfile.fields.email.issues() ?? []),
			...(saveProfile.fields.availability.issues() ?? []),
			...(saveProfile.fields.githubUrl.issues() ?? []),
			...(saveProfile.fields.mediumUrl.issues() ?? []),
			...(saveProfile.fields.experience.issues() ?? []),
			...(saveProfile.fields.education.issues() ?? []),
			...(saveProfile.fields.strengths.issues() ?? [])
		].map((issue) => issue.message);
		if (messages.length === 0) {
			lastInvalidKey = '';
			return;
		}
		const key = messages.join('|');
		if (key === lastInvalidKey) return;
		lastInvalidKey = key;
		void tick().then(() => {
			saveProfile.element?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
		});
	});
</script>

<svelte:head>
	<title>Edit profile | Achinike Portfolio dashboard</title>
</svelte:head>

<Card class="border-slate-700 bg-card">
	<CardHeader>
		<CardTitle>Edit profile</CardTitle>
		<p class="text-sm text-muted-foreground">
			One item per line for role lines, experience, education and strengths.
		</p>
	</CardHeader>
	<CardContent>
		<form {...saveProfile} class="space-y-5">
			<div class="space-y-2">
				<Label for="profile-name">Name</Label>
				<Input id="profile-name" {...saveProfile.fields.name.as('text')} aria-invalid={saveProfile.fields.name.issues() !== undefined} aria-describedby={saveProfile.fields.name.issues() ? 'profile-name-errors' : undefined} class="min-h-11" />
				<FieldErrors id="profile-name-errors" issues={saveProfile.fields.name.issues()} />
			</div>

			<div class="space-y-2">
				<Label for="profile-roles">Role lines (one per line)</Label>
				<Textarea id="profile-roles" rows={3} {...saveProfile.fields.roleLines.as('text')} aria-invalid={saveProfile.fields.roleLines.issues() !== undefined} aria-describedby={saveProfile.fields.roleLines.issues() ? 'profile-roles-errors' : undefined} />
				<FieldErrors id="profile-roles-errors" issues={saveProfile.fields.roleLines.issues()} />
			</div>

			<div class="space-y-2">
				<Label for="profile-headline">Headline</Label>
				<Textarea id="profile-headline" rows={2} {...saveProfile.fields.headline.as('text')} aria-invalid={saveProfile.fields.headline.issues() !== undefined} aria-describedby={saveProfile.fields.headline.issues() ? 'profile-headline-errors' : undefined} />
				<FieldErrors id="profile-headline-errors" issues={saveProfile.fields.headline.issues()} />
			</div>

			<div class="space-y-2">
				<Label for="profile-summary">Summary</Label>
				<Textarea id="profile-summary" rows={5} {...saveProfile.fields.summary.as('text')} aria-invalid={saveProfile.fields.summary.issues() !== undefined} aria-describedby={saveProfile.fields.summary.issues() ? 'profile-summary-errors' : undefined} />
				<FieldErrors id="profile-summary-errors" issues={saveProfile.fields.summary.issues()} />
			</div>

			<div class="grid gap-5 sm:grid-cols-2">
				<div class="space-y-2">
					<Label for="profile-email">Email</Label>
					<Input id="profile-email" type="email" {...saveProfile.fields.email.as('text')} aria-invalid={saveProfile.fields.email.issues() !== undefined} aria-describedby={saveProfile.fields.email.issues() ? 'profile-email-errors' : undefined} class="min-h-11" />
					<FieldErrors id="profile-email-errors" issues={saveProfile.fields.email.issues()} />
				</div>
				<div class="space-y-2">
					<Label for="profile-availability">Availability line</Label>
					<Input id="profile-availability" {...saveProfile.fields.availability.as('text')} aria-invalid={saveProfile.fields.availability.issues() !== undefined} aria-describedby={saveProfile.fields.availability.issues() ? 'profile-availability-errors' : undefined} class="min-h-11" />
					<FieldErrors id="profile-availability-errors" issues={saveProfile.fields.availability.issues()} />
				</div>
			</div>

			<div class="grid gap-5 sm:grid-cols-2">
				<div class="space-y-2">
					<Label for="profile-github">GitHub URL</Label>
					<Input id="profile-github" type="url" {...saveProfile.fields.githubUrl.as('text')} aria-invalid={saveProfile.fields.githubUrl.issues() !== undefined} aria-describedby={saveProfile.fields.githubUrl.issues() ? 'profile-github-errors' : undefined} class="min-h-11" />
					<FieldErrors id="profile-github-errors" issues={saveProfile.fields.githubUrl.issues()} />
				</div>
				<div class="space-y-2">
					<Label for="profile-medium">Medium URL (optional)</Label>
					<Input id="profile-medium" type="url" {...saveProfile.fields.mediumUrl.as('text')} aria-invalid={saveProfile.fields.mediumUrl.issues() !== undefined} aria-describedby={saveProfile.fields.mediumUrl.issues() ? 'profile-medium-errors' : undefined} class="min-h-11" placeholder="Leave empty to hide Medium buttons" />
					<FieldErrors id="profile-medium-errors" issues={saveProfile.fields.mediumUrl.issues()} />
					<p class="text-xs text-muted-foreground">
						Medium buttons appear on the public site only when this is filled in.
					</p>
				</div>
			</div>

			<div class="space-y-2">
				<Label for="profile-experience">Experience (one per line)</Label>
				<Textarea id="profile-experience" rows={4} {...saveProfile.fields.experience.as('text')} aria-invalid={saveProfile.fields.experience.issues() !== undefined} aria-describedby={saveProfile.fields.experience.issues() ? 'profile-experience-errors' : undefined} />
				<FieldErrors id="profile-experience-errors" issues={saveProfile.fields.experience.issues()} />
			</div>

			<div class="space-y-2">
				<Label for="profile-education">Education (one per line)</Label>
				<Textarea id="profile-education" rows={3} {...saveProfile.fields.education.as('text')} aria-invalid={saveProfile.fields.education.issues() !== undefined} aria-describedby={saveProfile.fields.education.issues() ? 'profile-education-errors' : undefined} />
				<FieldErrors id="profile-education-errors" issues={saveProfile.fields.education.issues()} />
			</div>

			<div class="space-y-2">
				<Label for="profile-strengths">Strengths (one per line)</Label>
				<Textarea id="profile-strengths" rows={4} {...saveProfile.fields.strengths.as('text')} aria-invalid={saveProfile.fields.strengths.issues() !== undefined} aria-describedby={saveProfile.fields.strengths.issues() ? 'profile-strengths-errors' : undefined} />
				<FieldErrors id="profile-strengths-errors" issues={saveProfile.fields.strengths.issues()} />
			</div>

			{#if formError}
				<p role="alert" class="text-sm text-destructive">
					{typeof formError === 'string' ? formError : (formError.message ?? 'Something went wrong. Please try again.')}
				</p>
			{/if}

			<Button
				type="submit"
				disabled={saveProfile.pending > 0}
				class="min-h-12 bg-accent text-accent-foreground hover:bg-accent/85"
			>
				{saveProfile.pending ? 'Saving…' : 'Save profile'}
			</Button>
		</form>
	</CardContent>
</Card>

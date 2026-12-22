<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';

	/** What went wrong, in a sentence. */
	const message = $derived.by(() => {
		const own = page.error?.message;
		if (own) return own;
		return page.status === 404
			? 'There is no page at this address.'
			: 'Something went wrong while loading this page.';
	});
</script>

<svelte:head>
	<title>{page.status} · CCATS</title>
</svelte:head>

<div class="mx-auto w-full max-w-content px-4 py-10 sm:px-6 sm:py-14">
	<h1 class="text-3xl font-normal tracking-tight text-ink sm:text-4xl">{page.status}</h1>
	<p class="mt-4">{message}</p>
	<p class="mt-6">
		<a href={resolve('/')} class="text-accent hover:underline">Search the catalogue</a>
	</p>
</div>

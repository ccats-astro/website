<script lang="ts">
	import { resolve } from '$app/paths';

	const TITLE = 'Explore in 3D';
</script>

<svelte:head>
	<title>{TITLE} · CCATS</title>
</svelte:head>

<div class="mx-auto w-full max-w-content px-4 py-10 sm:px-6 sm:py-14">
	<h1 class="text-3xl font-normal tracking-tight text-ink sm:text-4xl">{TITLE}</h1>
	<p class="mt-4 max-w-prose">
		The 3D view does not exist yet. When it is ready, this is where you will be able to see the
		entries of the catalogue in three dimensions.
	</p>
	<p class="mt-4 max-w-prose">
		Until then, you can look up entries with the
		<a href={resolve('/')} class="text-accent hover:underline">search on the home page</a>.
	</p>
</div>

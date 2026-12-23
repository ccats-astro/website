<script lang="ts">
	import { PUBLIC_EARLY_VERSION } from '$app/env/public';
	import CatalogueSearch from '#lib/components/CatalogueSearch.svelte';
	import { getExploreHref } from '#lib/explore.js';
	import { SITE } from '#lib/site.js';
</script>

<svelte:head>
	<title>{SITE.title}</title>
	<meta name="description" content={SITE.description} />
</svelte:head>

<div class="mx-auto w-full max-w-content px-4 py-10 sm:px-6 sm:py-14">
	{#if PUBLIC_EARLY_VERSION}
		<div class="max-w-prose space-y-4">
			<p>Welcome to the CCATS website. We're planning to put more here in the new year.</p>
			<p>
				For now, you might want to try
				<a
					href={getExploreHref()}
					data-sveltekit-reload
					rel="external"
					class="text-accent hover:underline"
				>
					exploring the catalogue using our interactive figure
				</a>, or
				<a href="https://zenodo.org/records/25562149" class="text-accent hover:underline">
					downloading it from Zenodo
				</a>.
			</p>
			<p>We hope that you have a lovely winter break. 🎄</p>
		</div>
	{:else}
		<h1 class="sr-only">Search the catalogue</h1>
		<p class="max-w-prose">
			CCATS lists star clusters, associations and tidal streams in the Milky Way.
		</p>

		<div class="mt-8">
			<CatalogueSearch />
		</div>
	{/if}
</div>

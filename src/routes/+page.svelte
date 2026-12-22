<script lang="ts">
	import CatalogueSearch from '#lib/components/CatalogueSearch.svelte';
	import { SITE } from '#lib/site.js';
</script>

<svelte:head>
	<title>{SITE.title}</title>
	<meta name="description" content={SITE.description} />
</svelte:head>

<div class="mx-auto w-full max-w-content px-4 py-10 sm:px-6 sm:py-14">
	<h1 class="sr-only">Search the catalogue</h1>
	<p class="max-w-prose">
		CCATS lists star clusters, associations and tidal streams in the Milky Way.
	</p>

	<div class="mt-8">
		<CatalogueSearch />
	</div>
</div>

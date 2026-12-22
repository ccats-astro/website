<script lang="ts">
	import ParameterTable from '#lib/components/ParameterTable.svelte';
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const cluster = $derived(data.cluster);
	const hasName = $derived(data.hasName);
</script>

<svelte:head>
	<title>{cluster.label} · CCATS</title>
	<meta
		name="description"
		content="Position, proper motions, distance and member count of {cluster.label} in the Catalogue of Clusters, Associations, and Tidal Streams."
	/>
</svelte:head>

<div class="mx-auto w-full max-w-content px-4 py-10 sm:px-6 sm:py-14">
	<h1 class="text-3xl font-normal tracking-tight text-ink sm:text-4xl">{cluster.label}</h1>

	{#if !hasName}
		<p class="mt-3 max-w-prose text-sm text-soft">
			This entry has no name in the catalogue. The label above is made from its position on the sky,
			and it will change if the position does.
			<a href={resolve('/about/names-and-web-addresses')} class="text-accent hover:underline">
				How these labels are made
			</a>
		</p>
	{/if}

	<div class="mt-8">
		<ParameterTable {cluster} />
		<p class="mt-3 text-sm text-soft">
			Values are rounded for display.
			<a href={resolve('/about/parameters')} class="text-accent hover:underline">
				About the parameters
			</a>
		</p>
	</div>
</div>

<script lang="ts">
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	import type { AssetPath } from '$app/types';
	import { nextSort, search } from '#lib/catalogue/search.js';
	import type { Sort, SortColumn } from '#lib/catalogue/search.js';
	import type { CatalogueFile, Cluster } from '#lib/catalogue/types.js';
	import { formatFixed } from '#lib/format.js';
	import ClusterTable from '#lib/components/ClusterTable.svelte';

	/** How many matches are listed at most. */
	const LIMIT = 100;

	// This generated file is intentionally absent in early builds, so it may be missing from AssetPath.
	const CATALOGUE_ASSET = 'data/clusters.json' as AssetPath;

	/** The whole catalogue once it is loaded, or null before that. It is large and never changed, so it is not made deeply reactive. */
	let catalogue: Cluster[] | null = $state.raw(null);
	/** Whether the last attempt to load the catalogue failed. */
	let failed = $state(false);
	/** What the visitor is looking for. */
	let query = $state('');
	/** How the entries are ordered. */
	let sort: Sort = $state({ column: 'label', direction: 'asc' });

	/** The search text, without the spaces at its ends. */
	const text = $derived(query.trim());

	/** Every match, in order, or null while the catalogue is not loaded. */
	const result = $derived(catalogue === null ? null : search(catalogue, text, sort));

	/** The matches that are listed. */
	const shown = $derived(result === null ? [] : result.clusters.slice(0, LIMIT));

	/** What the status line says. */
	const status = $derived.by(() => {
		if (failed) return 'The catalogue could not be loaded.';
		if (result === null) return 'Loading the catalogue…';

		if (text === '') return 'Type to search.';

		const { total } = result;
		if (total === 0) return `No entry matches "${text}".`;

		const matches = `${entries(total)} ${total === 1 ? 'matches' : 'match'} "${text}".`;
		return total > LIMIT ? `${matches} The first ${shown.length} are shown.` : matches;
	});

	/** A number of entries, as in "12,519 entries" or "1 entry". */
	function entries(count: number): string {
		return `${formatFixed(count, 0, true)} ${count === 1 ? 'entry' : 'entries'}`;
	}

	/** Loads the catalogue from the copy that is published with the site. */
	async function load(): Promise<void> {
		failed = false;
		try {
			const response = await fetch(asset(CATALOGUE_ASSET));
			if (!response.ok) {
				throw new Error(`The server answered with status ${response.status}.`);
			}
			const file = (await response.json()) as CatalogueFile;
			catalogue = file.clusters;
		} catch {
			failed = true;
		}
	}

	onMount(() => {
		void load();
	});
</script>

<div>
	<input
		type="search"
		aria-label="Search the catalogue by name"
		placeholder="Search by name, for example NGC 6709"
		autocomplete="off"
		spellcheck="false"
		bind:value={query}
		class="h-12 w-full rounded-md border border-line bg-page px-4 text-lg text-ink placeholder:text-soft focus:border-accent"
	/>

	<p aria-live="polite" class="mt-3 text-sm text-soft">
		{status}
	</p>

	{#if failed}
		<button
			type="button"
			onclick={() => void load()}
			class="mt-3 inline-flex h-12 shrink-0 items-center justify-center rounded-md border border-line px-5 font-medium text-ink hover:border-accent hover:text-accent"
		>
			Try again
		</button>
	{:else if catalogue !== null && text !== ''}
		<div class="mt-3">
			<ClusterTable
				clusters={shown}
				{sort}
				onsort={(column: SortColumn) => (sort = nextSort(sort, column))}
			/>
		</div>
	{/if}
</div>

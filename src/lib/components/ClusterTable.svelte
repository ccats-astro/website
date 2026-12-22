<script lang="ts">
	import { RESULT_COLUMNS, field, formatValue } from '#lib/catalogue/fields.js';
	import { resolve } from '$app/paths';
	import type { Sort, SortColumn } from '#lib/catalogue/search.js';
	import type { Cluster } from '#lib/catalogue/types.js';

	interface Props {
		/** The entries to show, in order. */
		clusters: readonly Cluster[];
		/** The order the entries are in. It marks the sorted column. */
		sort: Sort;
		/** Called with a column when the heading of that column is chosen. */
		onsort: (column: SortColumn) => void;
	}

	let { clusters, sort, onsort }: Props = $props();

	/** What `aria-sort` says about a column. */
	function ariaSort(column: SortColumn): 'ascending' | 'descending' | 'none' {
		if (sort.column !== column) return 'none';
		return sort.direction === 'asc' ? 'ascending' : 'descending';
	}

	/** The text of a heading: the name of the column and, when it has one, its unit in brackets. */
	function heading(column: SortColumn): string {
		if (column === 'label') return 'Name';
		const { label, resultLabel, unit } = field(column);
		const text = resultLabel ?? label;
		return unit === null ? text : `${text} (${unit})`;
	}
</script>

{#snippet headingCell(column: SortColumn, align: 'text-left' | 'text-right')}
	<th scope="col" aria-sort={ariaSort(column)} class={['px-3 py-2', align]}>
		<button
			type="button"
			onclick={() => onsort(column)}
			class={['inline-flex items-center gap-1 hover:text-ink', align]}
		>
			{heading(column)}
			{#if sort.column === column}
				<svg
					class="h-3 w-3"
					viewBox="0 0 12 12"
					fill="none"
					stroke="currentColor"
					stroke-width="1.5"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
				>
					{#if sort.direction === 'asc'}
						<path d="M6 10V2M2.5 5.5 6 2l3.5 3.5" />
					{:else}
						<path d="M6 2v8M2.5 6.5 6 10l3.5-3.5" />
					{/if}
				</svg>
			{/if}
		</button>
	</th>
{/snippet}

{#if clusters.length > 0}
	<div class="overflow-x-auto">
		<table class="w-full text-sm">
			<caption class="sr-only">Entries of the catalogue</caption>
			<thead>
				<tr class="border-b border-line bg-tint text-left font-medium text-soft">
					{@render headingCell('label', 'text-left')}
					{#each RESULT_COLUMNS as column (column)}
						{@render headingCell(column, 'text-right')}
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each clusters as cluster (cluster.id)}
					<tr class="border-b border-line hover:bg-tint">
						<td class="px-3 py-2 whitespace-nowrap">
							<a
								href={resolve('/cluster/[slug]', { slug: cluster.id })}
								class="text-accent hover:underline"
							>
								{cluster.label}
							</a>
							{#if cluster.name === null}
								<span
									class="ml-2 rounded bg-tint px-1.5 py-0.5 text-xs text-soft"
									title="This entry has no name in the catalogue. Its label is made from its position."
								>
									unnamed
								</span>
							{/if}
						</td>
						{#each RESULT_COLUMNS as column (column)}
							<td class="px-3 py-2 text-right whitespace-nowrap tabular-nums">
								{formatValue(column, cluster[column])}
							</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
{/if}

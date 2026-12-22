<script lang="ts">
	import { FIELDS, formatValue } from '#lib/catalogue/fields.js';
	import type { NumericField } from '#lib/catalogue/types.js';
	import type { Cluster } from '#lib/catalogue/types.js';
	import { formatDec, formatRa } from '#lib/format.js';

	interface Props {
		cluster: Omit<Cluster, 'name'>;
	}

	let { cluster }: Props = $props();

	/** The right ascension in hours, minutes and seconds, the declination in degrees, arcminutes and arcseconds, or null for every other field. */
	function sexagesimal(column: NumericField): string | null {
		if (column === 'ra') return formatRa(cluster.ra);
		if (column === 'dec') return formatDec(cluster.dec);
		return null;
	}
</script>

<div class="overflow-x-auto">
	<table class="w-full text-sm">
		<caption class="sr-only">Parameters of {cluster.label}</caption>
		<thead>
			<tr class="border-b border-line bg-tint text-left font-medium text-soft">
				<th scope="col" class="px-3 py-2">Parameter</th>
				<th scope="col" class="px-3 py-2">Value</th>
				<th scope="col" class="px-3 py-2">Catalogue column</th>
			</tr>
		</thead>
		<tbody>
			{#each FIELDS as field (field.column)}
				{const other = $derived(sexagesimal(field.column))}
				<tr class="border-b border-line">
					<th scope="row" class="px-3 py-2 text-left font-normal text-ink">
						{field.unit === null ? field.label : `${field.label} (${field.unit})`}
					</th>
					<td class="px-3 py-2 whitespace-nowrap tabular-nums">
						{formatValue(field.column, cluster[field.column])}{#if other !== null}°{/if}
						{#if other !== null}
							<span class="text-soft">{other}</span>
						{/if}
					</td>
					<td class="px-3 py-2 text-soft">{field.column}</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>

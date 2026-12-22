/**
 * Search over the catalogue. Everything here runs in the browser.
 */
import type { Cluster, NumericField } from './types';

export type SortColumn = 'label' | NumericField;

export interface Sort {
	column: SortColumn;
	direction: 'asc' | 'desc';
}

export interface SearchResult {
	/** Entries that match, in order. */
	clusters: Cluster[];
	/** How many entries match in total. */
	total: number;
}

/** Entries that are in the same place in the list, in order of their names. */
const byLabel = new Intl.Collator('en', { numeric: true });

/** Upper-case and lower-case letters match, and so do separators: "ngc 6709", "NGC_6709" and "ngc6709" find the same entries. */
function fold(text: string): string {
	return text.toLowerCase().replace(/[^a-z0-9+]/g, '');
}

/** Compares names as people read them, so that "NGC 2" comes before "NGC 10". */
function compareLabels(a: Cluster, b: Cluster): number {
	return byLabel.compare(a.label, b.label);
}

/** How well an entry's name matches the search text: 0 is an exact match, 1 the name starts with it, 2 it is contained in it. */
function matchRank(cluster: Cluster, needle: string): number | null {
	if (needle === '') return 2;
	const haystack = fold(cluster.label);
	if (haystack === needle) return 0;
	if (haystack.startsWith(needle)) return 1;
	return haystack.includes(needle) ? 2 : null;
}

/**
 * Finds the entries whose name matches the search text and puts them in order.
 *
 * An empty search text matches every entry. The best matches come first: an
 * exact match, then a name that starts with the text, then a name that contains
 * it. Within each of these groups the entries follow `sort`.
 *
 * Going through the whole catalogue takes a few milliseconds, so this is meant
 * to be called again for every change of the search text.
 */
export function search(clusters: readonly Cluster[], query: string, sort: Sort): SearchResult {
	const needle = fold(query);
	const matches: [rank: number, cluster: Cluster][] = [];
	for (const cluster of clusters) {
		const rank = matchRank(cluster, needle);
		if (rank !== null) matches.push([rank, cluster]);
	}

	matches.sort(([rankA, a], [rankB, b]) => {
		if (rankA !== rankB) return rankA - rankB;
		return compareClusters(a, b, sort);
	});

	return { clusters: matches.map(([, cluster]) => cluster), total: matches.length };
}

function compareClusters(a: Cluster, b: Cluster, sort: Sort): number {
	let difference: number;
	if (sort.column === 'label') {
		difference = compareLabels(a, b);
	} else {
		difference = a[sort.column] - b[sort.column];
	}
	if (difference !== 0) return sort.direction === 'asc' ? difference : -difference;
	return compareLabels(a, b);
}

/** The sort to use after a column heading is clicked: a new column starts in ascending order, the current one is reversed. */
export function nextSort(current: Sort, column: SortColumn): Sort {
	if (current.column === column) {
		return { column, direction: current.direction === 'asc' ? 'desc' : 'asc' };
	}
	return { column, direction: 'asc' };
}

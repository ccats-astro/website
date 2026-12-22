import assert from 'node:assert/strict';
import { test } from 'node:test';
import { nextSort, search } from './search.ts';
import type { Sort } from './search.ts';
import type { Cluster } from './types.ts';

const byLabel: Sort = { column: 'label', direction: 'asc' };

/** An entry with the given name; the other values are whatever the test needs. */
function entry(label: string, values: Partial<Cluster> = {}): Cluster {
	return {
		name: label,
		significance: 3,
		n_stars: 20,
		ra: 100,
		dec: -10,
		l: 200,
		b: 1,
		pmra: 0,
		pmdec: 0,
		distance_50: 1000,
		id: label.toLowerCase(),
		label,
		...values
	};
}

const clusters = [
	entry('NGC_100', { distance_50: 300, significance: 9 }),
	entry('NGC_10', { distance_50: 200, significance: 5 }),
	entry('NGC_2', { distance_50: 100, significance: 7 }),
	entry('HSC_399', { name: null, significance: 1 }),
	entry('CWNU 1518', { distance_50: 50 }),
	entry('CWN_9', { distance_50: 4000 })
];

function labels(sort: Sort, query = ''): string[] {
	return search(clusters, query, sort).clusters.map((cluster) => cluster.label);
}

test('an empty search lists every entry, in the order people read names', () => {
	assert.equal(search(clusters, '', byLabel).total, clusters.length);
	assert.deepEqual(labels(byLabel), [
		'CWN_9',
		'CWNU 1518',
		'HSC_399',
		'NGC_2',
		'NGC_10',
		'NGC_100'
	]);
});

test('upper and lower case, spaces and underscores all match', () => {
	assert.deepEqual(labels(byLabel, 'ngc 2'), ['NGC_2']);
	assert.deepEqual(labels(byLabel, 'HSC_399'), ['HSC_399']);
	assert.deepEqual(labels(byLabel, 'cwnu_1518'), ['CWNU 1518']);
});

test('a name that contains the search text matches too', () => {
	assert.deepEqual(labels(byLabel, '9'), ['CWN_9', 'HSC_399']);
	assert.deepEqual(labels(byLabel, '1518'), ['CWNU 1518']);
});

test('the best matches come first, whatever the sort is', () => {
	assert.deepEqual(labels(byLabel, 'ngc'), ['NGC_2', 'NGC_10', 'NGC_100']);
	assert.deepEqual(labels({ column: 'label', direction: 'desc' }, 'ngc'), [
		'NGC_100',
		'NGC_10',
		'NGC_2'
	]);
	// NGC_10 is an exact match, NGC_100 only starts with the text.
	assert.deepEqual(labels({ column: 'label', direction: 'desc' }, 'ngc 10'), ['NGC_10', 'NGC_100']);
});

test('entries can be sorted by a parameter, in both directions', () => {
	const nearest: Sort = { column: 'distance_50', direction: 'asc' };
	const furthest: Sort = { column: 'distance_50', direction: 'desc' };
	assert.deepEqual(labels(nearest), [
		'CWNU 1518',
		'NGC_2',
		'NGC_10',
		'NGC_100',
		'HSC_399',
		'CWN_9'
	]);
	assert.deepEqual(labels(furthest), [
		'CWN_9',
		'HSC_399',
		'NGC_100',
		'NGC_10',
		'NGC_2',
		'CWNU 1518'
	]);
});

test('entries that are equal under the sort fall back to their names', () => {
	const byStars: Sort = { column: 'n_stars', direction: 'desc' };
	assert.deepEqual(labels(byStars), [
		'CWN_9',
		'CWNU 1518',
		'HSC_399',
		'NGC_2',
		'NGC_10',
		'NGC_100'
	]);
});

test('a search nothing matches gives an empty list', () => {
	const result = search(clusters, 'no such entry', byLabel);
	assert.equal(result.total, 0);
	assert.deepEqual(result.clusters, []);
});

test('a label made from a position can be searched for', () => {
	const unnamed = entry('CCATS J912+1232', { name: null });
	assert.deepEqual(search([unnamed], 'j912+1232', byLabel).clusters, [unnamed]);
	assert.deepEqual(search([unnamed], 'ccats j912', byLabel).clusters, [unnamed]);
	assert.equal(search([unnamed], 'j912-1232', byLabel).total, 0);
});

test('clicking a heading starts a new sort or reverses the current one', () => {
	assert.deepEqual(nextSort(byLabel, 'distance_50'), { column: 'distance_50', direction: 'asc' });
	assert.deepEqual(nextSort({ column: 'distance_50', direction: 'asc' }, 'distance_50'), {
		column: 'distance_50',
		direction: 'desc'
	});
	assert.deepEqual(nextSort({ column: 'distance_50', direction: 'desc' }, 'distance_50'), {
		column: 'distance_50',
		direction: 'asc'
	});
});

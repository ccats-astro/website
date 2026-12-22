import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PANEL_SPECS, panelRows } from './panels-data.ts';
import type { PlotData } from './data.ts';

test('four panels are defined with the requested axes', () => {
	assert.deepEqual(
		PANEL_SPECS.map((panel) => panel.id),
		['sky', 'proper-motion', 'parallax', 'colour-magnitude']
	);
	assert.equal(PANEL_SPECS[2].spec.x, 'l');
	assert.equal(PANEL_SPECS[2].spec.y, 'parallax');
	assert.equal(PANEL_SPECS[3].spec.reverseY, true);
});

test('panel rows preserve original member indices and source IDs', () => {
	const plot: PlotData = {
		x: new Float32Array([0.5, 1.5]),
		y: new Float32Array([15, 14]),
		indices: new Uint32Array([2, 0]),
		xDomain: [0, 2],
		yDomain: [16, 13],
		count: 2
	};
	const sourceIds = new BigUint64Array([111n, 222n, 333n]);
	const rows = panelRows(plot, sourceIds);
	assert.deepEqual(rows[0], { x: 0.5, y: 15, memberIndex: 2, sourceId: 333n });
	assert.deepEqual(rows[1], { x: 1.5, y: 14, memberIndex: 0, sourceId: 111n });
});

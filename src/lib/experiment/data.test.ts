import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COLOR_MAGNITUDE, extractPlot, plotRows, type MemberData } from './data.ts';

const manifest = {
	format: 'test',
	littleEndian: true,
	columns: ['bp_rp', 'phot_g_mean_mag'],
	stride: 2,
	clusters: []
};
const cluster = { id: 'test', label: 'Test cluster', n: 0, file: 'test.bin' };

function member(values: number[]): MemberData {
	return {
		cluster: { ...cluster, n: values.length / 2 },
		manifest,
		values: new Float32Array(values),
		loadMs: 0
	};
}

function closeTo(actual: number, expected: number) {
	assert(Math.abs(actual - expected) < 1e-6, `${actual} is not close to ${expected}`);
}

test('plot extraction keeps finite pairs and applies the minimum CMD colour width', () => {
	const plot = extractPlot(
		member([0.5, 15, Number.NaN, 16, 1.5, 14, 0.7, Number.NaN, 1, 13]),
		COLOR_MAGNITUDE
	);
	assert.equal(plot.count, 3);
	assert.deepEqual(Array.from(plot.x), [0.5, 1.5, 1]);
	assert.deepEqual(Array.from(plot.y), [15, 14, 13]);
	assert.deepEqual(Array.from(plot.indices), [0, 2, 4]);
	// Mean colour = 1; the bright-star colour range is 1, so the minimum width of 2 applies.
	assert.deepEqual(plot.xDomain, [0, 2]);
	closeTo(plot.yDomain[0], 15.06);
	closeTo(plot.yDomain[1], 12.94);
});

test('other axes include the full finite range and CMD width uses stars with G < 18', () => {
	const values = Array.from({ length: 100 }, (_, index) => [index, index * 2]).flat();
	const fullPlot = extractPlot(member(values), { ...COLOR_MAGNITUDE, colourDomain: undefined });
	closeTo(fullPlot.xDomain[0], -2.97);
	closeTo(fullPlot.xDomain[1], 101.97);
	closeTo(fullPlot.yDomain[0], 203.94);
	closeTo(fullPlot.yDomain[1], -5.94);

	const plot = extractPlot(member(values), COLOR_MAGNITUDE);
	// Mean colour = 49.5. Stars with G < 18 have colours 0..8, so the width is 8.
	assert.deepEqual(plot.xDomain, [45.5, 53.5]);
	assert.equal(plot.count, 100);
	const rows = plotRows(plot);
	assert.equal(rows.length, 100);
	assert.deepEqual(rows[0], { x: 0, y: 0 });
	assert.deepEqual(rows[99], { x: 99, y: 198 });
});

test('CMD colour domain uses the minimum width when no stars are brighter than G=18', () => {
	const plot = extractPlot(member([0.2, 20, 0.8, 22, 0.4, 24]), COLOR_MAGNITUDE);
	const mean = (0.2 + 0.8 + 0.4) / 3;
	closeTo(plot.xDomain[0], mean - 1);
	closeTo(plot.xDomain[1], mean + 1);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDec, formatFixed, formatRa } from './format.ts';

test('a value is shown with a fixed number of decimals', () => {
	assert.equal(formatFixed(288.0686796396684, 5), '288.06868');
	assert.equal(formatFixed(4.120455127026445, 2), '4.12');
	assert.equal(formatFixed(-1.4357296036565033, 3), '-1.436');
	assert.equal(formatFixed(12, 2), '12.00');
});

test('thousands are separated by commas when asked for', () => {
	assert.equal(formatFixed(3558.707522443591, 1, true), '3,558.7');
	assert.equal(formatFixed(118121, 0, true), '118,121');
	assert.equal(formatFixed(-532967.8483228853, 0, true), '-532,968');
	assert.equal(formatFixed(999, 0, true), '999');
});

test('right ascension is shown in hours, minutes and seconds', () => {
	assert.equal(formatRa(288.0686796396684), '19h 12m 16.5s');
	assert.equal(formatRa(0), '0h 0m 0.0s');
	assert.equal(formatRa(360), '24h 0m 0.0s');
});

test('seconds that round up carry over into the minutes', () => {
	// 1h 0m 59.96s is shown as 1h 1m 0.0s, never as 1h 0m 60.0s.
	assert.equal(formatRa((3600 + 59.96) / 240), '1h 1m 0.0s');
});

test('declination is shown with its sign, in degrees, arcminutes and arcseconds', () => {
	assert.equal(formatDec(12.533093606682803), '+12° 31′ 59.1″');
	assert.equal(formatDec(-63.20110480157655), '-63° 12′ 4.0″');
	assert.equal(formatDec(0), '+0° 0′ 0.0″');
});

test('arcseconds that round up carry over into the arcminutes', () => {
	assert.equal(formatDec((3600 + 59.96) / 3600), '+1° 1′ 0.0″');
	assert.equal(formatDec(-(3600 + 59.96) / 3600), '-1° 1′ 0.0″');
});

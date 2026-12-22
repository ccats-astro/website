import assert from 'node:assert/strict';
import { test } from 'node:test';
import { displayLabel, positionLabel, toId } from './naming.mjs';

test('a label gives the minute of right ascension and the arcminute of declination', () => {
	// 9h12m24s, +12°32'24": inside 9h12m and +12°32'.
	assert.equal(positionLabel(138.1, 12.54), 'CCATS J912+1232');
	// The first second of the next minute and arcminute moves the label on.
	assert.equal(positionLabel(138.25, 12.54), 'CCATS J913+1232');
	assert.equal(positionLabel(138.1, 12.55), 'CCATS J912+1233');
});

test('hours have no leading zero; minutes, degrees and arcminutes always have two digits', () => {
	// 0h10m0s, +0°36'0".
	assert.equal(positionLabel(2.5, 0.6), 'CCATS J010+0036');
	// 23h59m57s, -0°29'54".
	assert.equal(positionLabel(359.99, -0.4985), 'CCATS J2359-0029');
});

test('a negative declination starts with a minus sign', () => {
	assert.equal(positionLabel(203.72289515383585, -63.20110480157655), 'CCATS J1334-6312');
});

test('display names render underscores as spaces without changing addresses', () => {
	assert.equal(displayLabel('NGC_6709'), 'NGC 6709');
	assert.equal(displayLabel('NGC_2184-splinter_(1)'), 'NGC 2184-splinter (1)');
	assert.equal(displayLabel('A__B'), 'A B');
	assert.equal(displayLabel('CCATS J912+1232'), 'CCATS J912+1232');
	assert.equal(toId('NGC_6709'), 'ngc-6709');
});

test('an address is a name in lower case, with runs of other characters as one hyphen', () => {
	assert.equal(toId('NGC_6709'), 'ngc-6709');
	assert.equal(toId('NGC_2184-splinter_(1)'), 'ngc-2184-splinter-1');
	assert.equal(toId('CCATS J912+1232'), 'ccats-j912+1232');
	assert.equal(toId('CCATS J1334-6312a'), 'ccats-j1334-6312a');
	assert.equal(toId('Alessi_J0622.4+2114'), 'alessi-j0622.4+2114');
	assert.equal(toId('  Two  spaces__here  '), 'two-spaces-here');
	assert.equal(toId("O'Henry"), 'o-henry');
});

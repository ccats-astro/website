/**
 * How the website names entries of the catalogue.
 *
 * Shared by scripts/build-catalogue.mjs, which applies it when the site is
 * built, and by the tests in naming.test.mjs.
 */

/** Start of the label given to an entry that has no name in the catalogue. */
const UNNAMED_PREFIX = 'CCATS';

/**
 * Label for an entry without a catalogue name, from its right ascension and
 * declination in degrees: "CCATS J" followed by the hours and minutes of right
 * ascension, then the sign, degrees and arcminutes of declination. Both are cut
 * off, not rounded, so the label names the minute of right ascension and the
 * arcminute of declination that the entry lies in.
 *
 * Hours are written without a leading zero; minutes, degrees and arcminutes
 * always have two digits, so 09h12m and +12d32' are written "CCATS J912+1232"
 * and 0h10m and +0d36' are written "CCATS J010+0036".
 *
 * @param {number} ra Right ascension, in degrees.
 * @param {number} dec Declination, in degrees.
 * @returns {string}
 */
export function positionLabel(ra, dec) {
	// Work in whole seconds of time and whole arcseconds, so that the minutes and
	// arcminutes come out as integers.
	const seconds = Math.floor(ra * 240);
	const hours = Math.floor(seconds / 3600);
	const minutes = Math.floor((seconds % 3600) / 60);
	const arcseconds = Math.floor(Math.abs(dec) * 3600);
	const degrees = Math.floor(arcseconds / 3600);
	const arcminutes = Math.floor((arcseconds % 3600) / 60);
	const pad = (value) => String(value).padStart(2, '0');
	return `${UNNAMED_PREFIX} J${hours}${pad(minutes)}${dec < 0 ? '-' : '+'}${pad(degrees)}${pad(arcminutes)}`;
}

/**
 * The name shown on the website. Runs of underscores are rendered as one space,
 * so "NGC_6709" is displayed as "NGC 6709". The stored name and the web address
 * keep their original form.
 *
 * @param {string} label
 * @returns {string}
 */
export function displayLabel(label) {
	return label.replace(/_+/g, ' ');
}

/**
 * The last part of the web address of an entry, made from its name or label:
 * `/cluster/${toId(label)}`.
 *
 * Letters are written in lower case. A run of characters other than letters,
 * digits, "+" and "." becomes one hyphen. The result never starts or ends with
 * a hyphen or a full stop.
 *
 * @param {string} label
 * @returns {string}
 */
export function toId(label) {
	return label
		.toLowerCase()
		.replace(/[^a-z0-9.+-]+/g, '-')
		.replace(/^[.-]+|-+$/g, '');
}

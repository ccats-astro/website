/** Formats a number with a fixed number of decimals, for display. */
export function formatFixed(value: number, decimals: number, group = false): string {
	const text = value.toFixed(decimals);
	if (!group) return text;
	const [integer, fraction] = text.split('.');
	const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
	return fraction === undefined ? grouped : `${grouped}.${fraction}`;
}

/** Right ascension in degrees, as hours, minutes and seconds: "19h 12m 16.5s". */
export function formatRa(ra: number): string {
	let seconds = round(ra * 240, 1);
	const hours = Math.floor(seconds / 3600);
	seconds -= hours * 3600;
	const minutes = Math.floor(seconds / 60);
	seconds -= minutes * 60;
	return `${hours}h ${minutes}m ${seconds.toFixed(1)}s`;
}

/** Declination in degrees, as degrees, arcminutes and arcseconds: "+12° 32′ 0.3″". */
export function formatDec(dec: number): string {
	const sign = dec < 0 ? '-' : '+';
	let arcseconds = round(Math.abs(dec) * 3600, 1);
	const degrees = Math.floor(arcseconds / 3600);
	arcseconds -= degrees * 3600;
	const arcminutes = Math.floor(arcseconds / 60);
	arcseconds -= arcminutes * 60;
	return `${sign}${degrees}° ${arcminutes}′ ${arcseconds.toFixed(1)}″`;
}

/** Rounds first, so that a value never comes out as 60 seconds or 60 arcminutes. */
function round(value: number, decimals: number): number {
	const factor = 10 ** decimals;
	return Math.round(value * factor) / factor;
}

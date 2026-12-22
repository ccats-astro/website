/**
 * One entry of the catalogue, as served in /data/clusters.json.
 *
 * The first ten fields are the columns of data/clusters.parquet, unchanged and
 * in the same order. The last two are added for this website.
 */
export interface Cluster {
	/** Name from the catalogue, or null when the entry has none. */
	name: string | null;
	/** Detection significance. No unit. */
	significance: number;
	/** Number of member stars. */
	n_stars: number;
	/** Right ascension, in degrees. */
	ra: number;
	/** Declination, in degrees. */
	dec: number;
	/** Galactic longitude, in degrees. */
	l: number;
	/** Galactic latitude, in degrees. */
	b: number;
	/** Proper motion in right ascension, in mas/yr. */
	pmra: number;
	/** Proper motion in declination, in mas/yr. */
	pmdec: number;
	/** Distance, in parsecs. */
	distance_50: number;

	/** Web address of the entry: /cluster/<id>. */
	id: string;
	/** Name shown on the website, with underscores rendered as spaces. For an entry without a name this is a label built from its position, such as "CCATS J912+1232". */
	label: string;
}

/** Numeric columns of the catalogue. */
export type NumericField = Exclude<keyof Cluster, 'name' | 'id' | 'label'>;

/** Shape of /data/clusters.json. */
export interface CatalogueFile {
	/** Day the file was generated from the catalogue, as YYYY-MM-DD. */
	generated: string;
	clusters: Cluster[];
}

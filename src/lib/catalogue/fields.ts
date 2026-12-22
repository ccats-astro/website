/**
 * Everything the website needs to know about a catalogue column: how it is
 * named, in which unit it is given, and how many decimals are shown.
 *
 * If a column is added to the catalogue, add it here as well. Values are rounded
 * for display; /data/clusters.json has them as they are in the catalogue.
 */
import { formatFixed } from '#lib/format.js';
import type { NumericField } from './types';

export interface Field {
	/** Column name in the catalogue. */
	column: NumericField;
	/** Name shown on the website. */
	label: string;
	/** Shorter name used as a search-result column heading, when the full name is too wide. */
	resultLabel?: string;
	/** Unit shown after the label, or null when the value has no unit. */
	unit: string | null;
	/** Number of decimals shown. */
	decimals: number;
	/** Whether thousands are separated by commas, like 21,586. */
	group: boolean;
	/** Whether the field is a column of the search results. */
	inResults: boolean;
}

export const FIELDS: readonly Field[] = [
	{
		column: 'ra',
		label: 'Right ascension',
		resultLabel: 'RA',
		unit: '°',
		decimals: 5,
		group: false,
		inResults: true
	},
	{
		column: 'dec',
		label: 'Declination',
		resultLabel: 'Dec',
		unit: '°',
		decimals: 5,
		group: false,
		inResults: true
	},
	{
		column: 'l',
		label: 'Galactic longitude',
		resultLabel: 'l',
		unit: '°',
		decimals: 5,
		group: false,
		inResults: true
	},
	{
		column: 'b',
		label: 'Galactic latitude',
		resultLabel: 'b',
		unit: '°',
		decimals: 5,
		group: false,
		inResults: true
	},
	{
		column: 'pmra',
		label: 'Proper motion in right ascension',
		unit: 'mas/yr',
		decimals: 3,
		group: false,
		inResults: false
	},
	{
		column: 'pmdec',
		label: 'Proper motion in declination',
		unit: 'mas/yr',
		decimals: 3,
		group: false,
		inResults: false
	},
	{
		column: 'distance_50',
		label: 'Distance',
		unit: 'pc',
		decimals: 1,
		group: true,
		inResults: true
	},
	{
		column: 'n_stars',
		label: 'Number of member stars',
		resultLabel: 'Stars',
		unit: null,
		decimals: 0,
		group: true,
		inResults: true
	},
	{
		column: 'significance',
		label: 'Significance',
		unit: null,
		decimals: 2,
		group: false,
		inResults: true
	}
];

const BY_COLUMN = new Map(FIELDS.map((field) => [field.column, field]));

/** The definition of a catalogue column. */
export function field(column: NumericField): Field {
	const definition = BY_COLUMN.get(column);
	if (definition === undefined) {
		throw new Error(`The catalogue column "${column}" is not described in fields.ts.`);
	}
	return definition;
}

/** A catalogue value, rounded for display. */
export function formatValue(column: NumericField, value: number): string {
	const definition = field(column);
	return formatFixed(value, definition.decimals, definition.group);
}

/** The columns of the search results. */
export const RESULT_COLUMNS: readonly NumericField[] = FIELDS.filter((f) => f.inResults).map(
	(f) => f.column
);

/**
 * Builds the data file that the website reads from the catalogue's parquet file.
 *
 *   data/clusters.parquet  ->  static/data/clusters.json
 *
 * The output keeps every column of the parquet file, unchanged and in the same
 * order, and adds two fields:
 *
 *   - `id`:    the last part of the entry's web address (/cluster/<id>)
 *   - `label`: the name shown on the website
 *
 * Entries without a name in the catalogue get a label built from their position,
 * like "CCATS J912+1232". How names turn into labels and addresses is defined in
 * naming.mjs.
 *
 * Runs automatically before `npm run dev` and `npm run build`.
 */
import { mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { decompress } from 'fzstd';
import { parquetReadObjects } from 'hyparquet';
import { loadEnv } from 'vite';
import { displayLabel, positionLabel, toId } from './naming.mjs';

const SOURCE = 'data/clusters.parquet';
const OUTPUT = 'static/data/clusters.json';

/** Columns the website relies on. Any other columns are copied across as they are. */
const REQUIRED_COLUMNS = [
	'name',
	'significance',
	'n_stars',
	'ra',
	'dec',
	'l',
	'b',
	'pmra',
	'pmdec',
	'distance_50'
];

const NUMBER_COLUMNS = REQUIRED_COLUMNS.filter((column) => column !== 'name');

main().catch((error) => {
	console.error(`\nCould not build the catalogue data: ${error.message}\n`);
	process.exit(1);
});

async function main() {
	const mode = process.argv[2] ?? 'production';
	const env = loadEnv(mode, process.cwd(), 'PUBLIC_');
	const early = env.PUBLIC_EARLY_VERSION !== 'false';

	if (early) {
		await rm(OUTPUT, { force: true });
		console.log(
			'Early version enabled: skipping catalogue conversion and removing any stale ' +
				`${OUTPUT}. Neither ${SOURCE} nor ${OUTPUT} is required.`
		);
		return;
	}

	const rows = await readParquet(SOURCE);
	const clusters = buildEntries(rows);
	await writeJson(OUTPUT, { generated: new Date().toISOString().slice(0, 10), clusters });
}

async function readParquet(file) {
	if (!(await exists(file))) {
		throw new Error(
			`${file} was not found. The website is built from this file, so it has to be in place.`
		);
	}
	const bytes = new Uint8Array(await readFile(file));
	const parquet = {
		byteLength: bytes.byteLength,
		slice: async (start, end) => bytes.slice(start, end).buffer
	};
	const rows = await parquetReadObjects({
		file: parquet,
		compressors: { ZSTD: (data) => decompress(data) }
	});
	if (rows.length === 0) throw new Error(`${file} contains no entries.`);
	return rows;
}

function buildEntries(rows) {
	const columns = Object.keys(rows[0]);
	const missing = REQUIRED_COLUMNS.filter((column) => !columns.includes(column));
	if (missing.length > 0) {
		throw new Error(
			`${SOURCE} is missing the column${missing.length === 1 ? '' : 's'} ${missing.join(', ')}. ` +
				`It has: ${columns.join(', ')}. Update scripts/build-catalogue.mjs and the website's field ` +
				'definitions if the catalogue layout has changed.'
		);
	}

	rows.forEach((row, index) => {
		if (row.name !== null && typeof row.name !== 'string') {
			throw new Error(`Entry ${index}: "name" is ${typeof row.name}, expected a name or null.`);
		}
		for (const column of NUMBER_COLUMNS) {
			if (typeof row[column] !== 'number' || Number.isNaN(row[column])) {
				throw new Error(`Entry ${index}: "${column}" is missing or not a number.`);
			}
		}
	});

	// Entries without a name that would get the same label are told apart with a letter.
	const unnamed = new Map();
	for (const row of rows) {
		if (row.name !== null) continue;
		const label = positionLabel(row.ra, row.dec);
		if (!unnamed.has(label)) unnamed.set(label, []);
		unnamed.get(label).push(row);
	}
	const letters = new Map();
	for (const [label, group] of unnamed) {
		if (group.length === 1) continue;
		if (group.length > 26)
			throw new Error(`More than 26 unnamed entries share the label ${label}.`);
		const fromWestToEast = [...group].sort((a, b) => a.ra - b.ra || a.dec - b.dec);
		fromWestToEast.forEach((row, position) => {
			letters.set(row, `${label}${String.fromCharCode(97 + position)}`);
		});
	}

	const names = new Set();
	const ids = new Map();
	const clusters = rows.map((row, index) => {
		if (row.name !== null) {
			if (names.has(row.name))
				throw new Error(`Entry ${index}: the name ${row.name} is used twice.`);
			names.add(row.name);
		}
		const catalogueLabel = row.name ?? letters.get(row) ?? positionLabel(row.ra, row.dec);
		const id = toId(catalogueLabel);
		if (!/^[a-z0-9][a-z0-9.+-]*$/.test(id) || id.endsWith('.')) {
			throw new Error(
				`Entry ${index}: "${catalogueLabel}" cannot be turned into a web address (${id}).`
			);
		}
		const other = ids.get(id);
		if (other !== undefined) {
			throw new Error(`Entries ${other} and ${index} would share the web address /cluster/${id}.`);
		}
		ids.set(id, index);
		return { ...row, id, label: displayLabel(catalogueLabel) };
	});

	const withoutName = clusters.filter((cluster) => cluster.name === null).length;
	console.log(
		`Read ${clusters.length} entries from ${SOURCE}: ` +
			`${clusters.length - withoutName} with a catalogue name, ${withoutName} with a label made from their position` +
			(letters.size > 0 ? ` (${letters.size} of these told apart with a letter)` : '') +
			'.'
	);
	return clusters;
}

async function writeJson(file, value) {
	await mkdir(path.dirname(file), { recursive: true });
	await writeFile(file, JSON.stringify(value));
	const { size } = await stat(file);
	console.log(`Wrote ${file} (${(size / 1e6).toFixed(2)} MB).`);
}

async function exists(file) {
	try {
		await stat(file);
		return true;
	} catch {
		return false;
	}
}

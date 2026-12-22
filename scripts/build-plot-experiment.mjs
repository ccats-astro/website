/**
 * Generates the small, optional data files used by the plotting experiments.
 *
 * This script is deliberately NOT part of the production build. Run it manually
 * with `npm run experiment:data` when data/members.parquet is available. The
 * generated files are ignored by git; without them the experiment pages explain
 * how to generate them instead of failing the static build.
 *
 * Two formats are written:
 * - manifest.json: Float32 BP-RP and G magnitude values for the renderer comparison.
 * - panels-manifest.json: source IDs followed by seven Float32 columns for the
 *   four-panel LayerCake experiment. IDs come first so both typed-array views
 *   are correctly aligned in the browser.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { decompress } from 'fzstd';
import { parquetMetadata, parquetReadObjects } from 'hyparquet';

const CLUSTERS_FILE = 'static/data/clusters.json';
const MEMBERS_FILE = 'data/members.parquet';
const OUTPUT_DIRECTORY = 'static/experiment';
const COLUMNS = ['bp_rp', 'phot_g_mean_mag'];
const PANEL_COLUMNS = ['l', 'b', 'pmra', 'pmdec', 'parallax', 'bp_rp', 'phot_g_mean_mag'];
const TARGETS = [
	{ name: 'NGC_5139', id: 'ngc-5139' },
	{ name: 'NGC_104', id: 'ngc-104' }
];

async function main() {
	const clusters = JSON.parse(await readFile(CLUSTERS_FILE, 'utf8')).clusters;
	const bytes = new Uint8Array(await readFile(MEMBERS_FILE));
	const metadata = parquetMetadata(bytes);
	const file = {
		byteLength: bytes.byteLength,
		slice: async (start, end) => bytes.slice(start, end).buffer
	};
	const compressors = { ZSTD: (data) => decompress(data) };

	let offset = 0;
	const ranges = new Map();
	for (const cluster of clusters) {
		if (TARGETS.some((target) => target.name === cluster.name)) {
			ranges.set(cluster.name, {
				...cluster,
				start: offset,
				end: offset + cluster.n_stars
			});
		}
		offset += cluster.n_stars;
	}
	if (offset !== Number(metadata.num_rows)) {
		throw new Error(
			`Cluster member counts sum to ${offset}, but ${MEMBERS_FILE} has ${metadata.num_rows} rows. ` +
				'The experiment relies on members being in the same order as clusters.parquet.'
		);
	}

	await mkdir(OUTPUT_DIRECTORY, { recursive: true });
	const manifest = {
		format: 'ccats-plot-experiment-float32-v1',
		littleEndian: true,
		columns: COLUMNS,
		stride: COLUMNS.length,
		clusters: []
	};
	const panelManifest = {
		format: 'ccats-plot-experiment-panels-v1',
		littleEndian: true,
		idBytes: 8,
		columns: PANEL_COLUMNS,
		stride: PANEL_COLUMNS.length,
		clusters: []
	};

	for (const target of TARGETS) {
		const range = ranges.get(target.name);
		if (!range) throw new Error(`${target.name} was not found in ${CLUSTERS_FILE}.`);
		const rows = await parquetReadObjects({
			file,
			metadata,
			compressors,
			columns: ['name', 'source_id', ...PANEL_COLUMNS],
			rowStart: range.start,
			rowEnd: range.end
		});
		if (rows.length !== range.n_stars) {
			throw new Error(`${target.name}: expected ${range.n_stars} members, read ${rows.length}.`);
		}

		const values = new Float32Array(rows.length * COLUMNS.length);
		const panelValues = new Float32Array(rows.length * PANEL_COLUMNS.length);
		const sourceIds = new BigUint64Array(rows.length);
		rows.forEach((row, rowIndex) => {
			if (row.name !== target.name) {
				throw new Error(
					`${target.name}: member order mismatch at row ${range.start + rowIndex}: ${row.name}.`
				);
			}
			COLUMNS.forEach((column, columnIndex) => {
				values[rowIndex * COLUMNS.length + columnIndex] = row[column] ?? Number.NaN;
			});
			PANEL_COLUMNS.forEach((column, columnIndex) => {
				panelValues[rowIndex * PANEL_COLUMNS.length + columnIndex] = row[column] ?? Number.NaN;
			});
			sourceIds[rowIndex] = BigInt(row.source_id);
		});

		const filename = `${target.id}.bin`;
		await writeFile(`${OUTPUT_DIRECTORY}/${filename}`, values);
		manifest.clusters.push({
			id: target.id,
			label: range.label,
			n: range.n_stars,
			file: filename
		});

		const panelFilename = `${target.id}-panels.bin`;
		const packed = new Uint8Array(sourceIds.byteLength + panelValues.byteLength);
		packed.set(new Uint8Array(sourceIds.buffer), 0);
		packed.set(new Uint8Array(panelValues.buffer), sourceIds.byteLength);
		await writeFile(`${OUTPUT_DIRECTORY}/${panelFilename}`, packed);
		panelManifest.clusters.push({
			id: target.id,
			label: range.label,
			n: range.n_stars,
			file: panelFilename
		});
		console.log(
			`${range.label}: wrote ${rows.length} members to ${filename} and ${panelFilename}.`
		);
	}

	await writeFile(`${OUTPUT_DIRECTORY}/manifest.json`, JSON.stringify(manifest, null, 2));
	await writeFile(
		`${OUTPUT_DIRECTORY}/panels-manifest.json`,
		JSON.stringify(panelManifest, null, 2)
	);
	console.log(`Wrote ${OUTPUT_DIRECTORY}/manifest.json and panels-manifest.json.`);
}

main().catch((error) => {
	console.error(`\nCould not generate the plot experiment data: ${error.message}\n`);
	process.exit(1);
});

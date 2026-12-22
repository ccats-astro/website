/**
 * The catalogue as the website is being built. The pages of the entries are
 * generated from it, so it is never loaded in the browser: there the search
 * fetches /data/clusters.json instead.
 *
 * This module reads a file, so it can only be used on the server, while the
 * site is built.
 */
import { readFile } from 'node:fs/promises';
import type { CatalogueFile, Cluster } from '#lib/catalogue/types.js';

const FILE = 'static/data/clusters.json';

let catalogue: Promise<CatalogueFile> | undefined;

/** The whole catalogue. */
export function loadCatalogue(): Promise<CatalogueFile> {
	catalogue ??= readFile(FILE, 'utf8')
		.then(JSON.parse)
		.catch((error: unknown) => {
			throw new Error(
				`${FILE} could not be read (${error instanceof Error ? error.message : String(error)}). It is generated from data/clusters.parquet by \`npm run catalogue\`.`
			);
		});
	return catalogue;
}

/** Every entry, by web address. */
export async function clustersById(): Promise<Map<string, Cluster>> {
	const { clusters } = await loadCatalogue();
	return new Map(clusters.map((cluster) => [cluster.id, cluster]));
}

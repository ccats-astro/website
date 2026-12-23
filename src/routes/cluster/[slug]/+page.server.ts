import { PUBLIC_EARLY_VERSION } from '$app/env/public';
import { error } from '@sveltejs/kit';
import type { EntryGenerator, PageServerLoad } from './$types';
import { clustersById, loadCatalogue } from '#lib/server/catalogue.js';

export const prerender = !PUBLIC_EARLY_VERSION;

/** A page for every entry of the catalogue. They are all generated when the site is built. */
export const entries: EntryGenerator = async () => {
	if (PUBLIC_EARLY_VERSION) {
		return [];
	}

	const { clusters } = await loadCatalogue();
	return clusters.map(({ id }) => ({ slug: id }));
};

export const load: PageServerLoad = async ({ params }) => {
	if (PUBLIC_EARLY_VERSION) {
		error(404, 'There is no entry at this address in the catalogue.');
	}

	const entry = (await clustersById()).get(params.slug);
	if (entry === undefined) {
		error(404, 'There is no entry at this address in the catalogue.');
	}
	// Only the formatted display label is needed on the page. Keeping the raw
	// catalogue name out of the page data also keeps its underscores out of the HTML.
	const { name, ...cluster } = entry;
	return { cluster, hasName: name !== null };
};

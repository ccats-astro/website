import { error } from '@sveltejs/kit';
import type { EntryGenerator, PageServerLoad } from './$types';
import { clustersById, loadCatalogue } from '#lib/server/catalogue.js';

/** A page for every entry of the catalogue. They are all generated when the site is built. */
export const entries: EntryGenerator = async () => {
	const { clusters } = await loadCatalogue();
	return clusters.map(({ id }) => ({ slug: id }));
};

export const load: PageServerLoad = async ({ params }) => {
	const entry = (await clustersById()).get(params.slug);
	if (entry === undefined) {
		error(404, 'There is no entry at this address in the catalogue.');
	}
	// Only the formatted display label is needed on the page. Keeping the raw
	// catalogue name out of the page data also keeps its underscores out of the HTML.
	const { name, ...cluster } = entry;
	return { cluster, hasName: name !== null };
};

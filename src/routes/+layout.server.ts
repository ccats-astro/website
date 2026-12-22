import type { LayoutServerLoad } from './$types';
import { loadCatalogue } from '#lib/server/catalogue.js';

/** Facts shown in the footer on every page. They are worked out while the site is built. */
export const load: LayoutServerLoad = async () => {
	const { clusters, generated } = await loadCatalogue();
	return {
		total: clusters.length,
		generated,
		year: new Date().getUTCFullYear()
	};
};

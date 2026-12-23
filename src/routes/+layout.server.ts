import { PUBLIC_EARLY_VERSION } from '$app/env/public';
import type { LayoutServerLoad } from './$types';
import { loadCatalogue } from '#lib/server/catalogue.js';

/** Facts shown in the footer on every page. They are worked out while the site is built. */
export const load: LayoutServerLoad = async () => {
	if (PUBLIC_EARLY_VERSION) {
		return {
			total: null,
			generated: null,
			year: new Date().getUTCFullYear()
		};
	}

	const { clusters, generated } = await loadCatalogue();
	return {
		total: clusters.length,
		generated,
		year: new Date().getUTCFullYear()
	};
};

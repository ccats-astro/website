import { PUBLIC_EARLY_VERSION } from '$app/env/public';
import { loadCatalogue } from '#lib/server/catalogue.js';
import { SITE } from '#lib/site.js';
import type { RequestHandler } from './$types';

export const prerender = true;

/** Lists every page of the site for search engines. Generated when the site is built. */
export const GET: RequestHandler = async () => {
	const pages = ['', '/explore.html', '/about'];
	const locations = [...pages];

	if (!PUBLIC_EARLY_VERSION) {
		const { clusters } = await loadCatalogue();
		locations.push(...clusters.map(({ id }) => `/cluster/${id}`));
	}

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${locations.map((location) => `\t<url><loc>${SITE.origin}${escape(location)}</loc></url>`).join('\n')}
</urlset>
`;
	return new Response(xml, {
		headers: { 'content-type': 'application/xml; charset=utf-8' }
	});
};

function escape(text: string): string {
	return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

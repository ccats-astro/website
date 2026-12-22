/**
 * The pages of the About section. Each one is a `+page.md` file in a folder of
 * src/routes/about. Its first heading is its title and its first paragraph is
 * the summary shown in the list on the About page. A page can also set an
 * `order` in its frontmatter to fix where it appears in that list.
 */

import type { RouteId } from '$app/types';

/** The static routes below /about. A dynamic route here would need parameters for resolve(). */
type AboutRoute = Extract<RouteId, `/about${string}`>;

export interface AboutPage {
	/** Address of the page, such as /about/parameters. */
	href: AboutRoute;
	/** Its first heading. */
	title: string;
	/** Its first paragraph, as plain text. */
	summary: string | null;
}

interface AboutDocument {
	metadata?: { order?: number };
	plugin_data?: { page?: { title?: string; excerpt?: string } };
}

const documents = import.meta.glob<AboutDocument>('/src/routes/about/*/+page.md', {
	query: '?data',
	eager: true
});

interface OrderedAboutPage extends AboutPage {
	order: number;
}

export const ABOUT_PAGES: readonly AboutPage[] = Object.entries(documents)
	.map(([file, document]): OrderedAboutPage => {
		const folder = file.slice(0, file.lastIndexOf('/'));
		const name = folder.slice(folder.lastIndexOf('/') + 1);
		return {
			// The folder containing +page.md is the route. SvelteKit includes it in RouteId.
			href: `/about/${name}` as AboutRoute,
			title: document.plugin_data?.page?.title ?? name,
			summary: document.plugin_data?.page?.excerpt ?? null,
			order: document.metadata?.order ?? Number.POSITIVE_INFINITY
		};
	})
	.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title))
	.map(({ href, title, summary }) => ({ href, title, summary }));

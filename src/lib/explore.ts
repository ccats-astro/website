import { asset } from '$app/paths';

/**
 * Returns the canonical public URL for the standalone Explore figure.
 * GitHub Pages serves static/explore.html at the clean /explore path as well as
 * /explore.html; the static file redirects only the .html address. Evaluate
 * asset() for each rendered page so the configured base path is preserved.
 */
export function getExploreHref(): string {
	return asset('explore.html').replace(/\.html$/, '');
}

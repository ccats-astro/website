import { asset } from '$app/paths';
import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const prerender = true;

// Write the prerendered redirect to explore/index.html so it does not
// overwrite the standalone figure at explore.html.
export const trailingSlash = 'always';

export const GET: RequestHandler = () => {
	redirect(308, asset('explore.html'));
};

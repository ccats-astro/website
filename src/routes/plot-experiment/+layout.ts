import { PUBLIC_EARLY_VERSION } from '$app/env/public';
import { error } from '@sveltejs/kit';
import type { LayoutLoad } from './$types';

export const prerender = !PUBLIC_EARLY_VERSION;

export const load: LayoutLoad = () => {
	if (PUBLIC_EARLY_VERSION) {
		error(404, 'Not found');
	}
};

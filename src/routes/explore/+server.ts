import { readFile } from 'node:fs/promises';
import type { RequestHandler } from './$types';

export const prerender = false;

const FILE = 'static/explore.html';

/** Serve the standalone figure at its clean address during development. */
export const GET: RequestHandler = async () => {
	const html = await readFile(FILE, 'utf8');
	return new Response(html, {
		headers: { 'content-type': 'text/html; charset=utf-8' }
	});
};

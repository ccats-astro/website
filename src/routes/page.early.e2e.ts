import { expect, test } from '@playwright/test';
import { existsSync } from 'node:fs';

const FIRST_STUB_SENTENCE =
	"Welcome to the CCATS website. We're planning to put more here in the new year.";
const SECOND_STUB_SENTENCE =
	'For now, you might want to try exploring the catalogue using our interactive figure, or downloading it from Zenodo.';

test('the early home page is a stub and keeps Explore and Zenodo links', async ({ page }) => {
	const catalogueRequests: string[] = [];
	page.on('request', (request) => {
		if (new URL(request.url()).pathname === '/data/clusters.json') {
			catalogueRequests.push(request.url());
		}
	});

	await page.goto('/');
	await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
		'content',
		'Catalogue - CCATS'
	);
	const main = page.locator('main');
	await expect(main).toContainText(FIRST_STUB_SENTENCE);
	// Assert the sentence as rendered text so the links inside it do not split the match.
	await expect(main).toContainText(SECOND_STUB_SENTENCE);
	await expect(page.getByRole('searchbox')).toHaveCount(0);
	const footer = page.locator('footer');
	await expect(footer).not.toContainText('entries');
	await expect(footer).not.toContainText('Generated on');
	await expect(footer.getByRole('link', { name: 'GitHub', exact: true })).toHaveAttribute(
		'href',
		'https://github.com/ccats-astro'
	);

	await expect(
		page.getByRole('link', {
			name: 'exploring the catalogue using our interactive figure',
			exact: true
		})
	).toHaveAttribute('href', /\/explore$/);
	await expect(
		page.getByRole('link', { name: 'downloading it from Zenodo', exact: true })
	).toHaveAttribute('href', 'https://zenodo.org/records/25562149');
	expect(catalogueRequests).toEqual([]);
});

test('early mode returns 404 for catalogue data, cluster pages and every plotting route', async ({
	page
}) => {
	for (const path of [
		'/data/clusters.json',
		'/cluster/ngc-6709',
		'/plot-experiment',
		'/plot-experiment/panels',
		'/plot-experiment/compare'
	]) {
		const response = await page.request.get(path);
		expect(response.status(), path).toBe(404);
	}
});

test('the early build omits generated catalogue and plotting artifacts', () => {
	for (const path of ['build/data', 'build/experiment', 'build/cluster', 'build/plot-experiment']) {
		expect(existsSync(path), path).toBe(false);
	}
});

test('the early sitemap keeps About and Explore but omits disabled routes', async ({ page }) => {
	const response = await page.request.get('/sitemap.xml');
	expect(response.ok()).toBeTruthy();
	const sitemap = await response.text();
	expect(sitemap).toContain('/about');
	expect(sitemap).toContain('/explore');
	expect(sitemap).not.toContain('/cluster/');
	expect(sitemap).not.toContain('/plot-experiment');
});

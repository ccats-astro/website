import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

interface TestCluster {
	id: string;
	label: string;
	name: string | null;
	ra: number;
	distance_50: number;
}

async function clusters(page: Page): Promise<TestCluster[]> {
	const response = await page.request.get('/data/clusters.json');
	expect(response.ok()).toBeTruthy();
	const file = (await response.json()) as { clusters: TestCluster[] };
	return file.clusters;
}

function pick(items: TestCluster[], predicate: (item: TestCluster) => boolean): TestCluster {
	const item = items.find(predicate);
	if (!item) throw new Error('The catalogue does not contain the entry needed by this test.');
	return item;
}

function namedEntry(items: TestCluster[]): TestCluster {
	return (
		items.find((cluster) => cluster.name?.includes('_')) ??
		pick(items, (cluster) => cluster.name !== null)
	);
}

function distance(value: number): string {
	return value.toLocaleString('en-US', {
		minimumFractionDigits: 1,
		maximumFractionDigits: 1
	});
}

test('the home page hides results until a name is entered and searches in the browser', async ({
	page
}) => {
	const catalogue = await clusters(page);
	const named = namedEntry(catalogue);
	expect(named.label).toBe(named.name?.replace(/_+/g, ' '));
	expect(named.label).not.toContain('_');

	await page.goto('/');
	await expect(page.locator('h1')).toHaveText('Search the catalogue');
	await expect(page.locator('main')).not.toContainText('Type a name to look up an entry');
	await expect(page.getByText('Type to search.', { exact: true })).toBeVisible();
	await expect(page.locator('table')).toHaveCount(0);
	const fontSize = await page
		.locator('body')
		.evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize));
	expect(fontSize).toBeGreaterThan(16);

	const requests: string[] = [];
	page.on('request', (request) => requests.push(request.url()));
	const search = page.getByRole('searchbox', { name: 'Search the catalogue by name' });
	await search.fill(named.label.replaceAll('_', ' ').toLowerCase());
	await expect(page.getByRole('link', { name: named.label, exact: true })).toBeVisible();

	await search.fill('no such entry xyz');
	await expect(page.getByText('No entry matches "no such entry xyz".')).toBeVisible();
	await expect(page.locator('tbody tr')).toHaveCount(0);

	await search.fill('');
	await expect(page.getByText('Type to search.', { exact: true })).toBeVisible();
	await expect(page.locator('table')).toHaveCount(0);
	expect(requests).toEqual([]);
});

test('the header, main content and footer are centered at 900px', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	await page.goto('/');

	for (const selector of ['header > div', 'main > div', 'footer > div']) {
		const geometry = await page
			.locator(selector)
			.first()
			.evaluate((element) => {
				const bounds = element.getBoundingClientRect();
				return {
					center: bounds.x + bounds.width / 2,
					viewportCenter: document.documentElement.clientWidth / 2,
					width: bounds.width
				};
			});
		expect(geometry.width, selector).toBe(900);
		expect(Math.abs(geometry.center - geometry.viewportCenter), selector).toBeLessThanOrEqual(1);
	}
});

test('the footer carries catalogue facts, copyright and the download link on every page', async ({
	page
}) => {
	const catalogue = await clusters(page);
	await page.goto('/');

	await expect(page.locator('main')).not.toContainText(
		'The Catalogue of Clusters, Associations, and Tidal Streams'
	);
	await expect(page.locator('main')).not.toContainText('Generated on');

	for (const path of ['/', '/about']) {
		await page.goto(path);
		const footer = page.locator('footer');
		await expect(footer).toContainText(`© The CCATS Project ${new Date().getUTCFullYear()}.`);
		await expect(footer).toContainText(`${catalogue.length.toLocaleString('en-US')} entries`);
		await expect(footer).toContainText('Generated on');
		await expect(footer).not.toContainText(
			'The Catalogue of Clusters, Associations, and Tidal Streams'
		);
		await expect(footer.getByRole('link', { name: 'Download', exact: true })).toHaveAttribute(
			'href',
			'https://zenodo.org/records/25562149'
		);
		await expect(footer.getByRole('link', { name: 'GitHub', exact: true })).toHaveAttribute(
			'href',
			'https://github.com/ccats-astro'
		);
	}
});

test('an entry page shows its parameters and special characters work in addresses', async ({
	page
}) => {
	const catalogue = await clusters(page);
	const named = namedEntry(catalogue);
	const special = [
		catalogue.find((cluster) => cluster.id.includes('+')),
		catalogue.find((cluster) => cluster.id.includes('.')),
		catalogue.find((cluster) => cluster.name?.includes('(')),
		catalogue.find((cluster) => cluster.name === null && /[a-z]$/.test(cluster.id))
	].filter((cluster): cluster is TestCluster => cluster !== undefined);

	await page.goto(`/cluster/${named.id}`);
	await expect(page.locator('h1')).toHaveText(named.label);
	await expect(page.locator('h1')).not.toContainText('_');
	await expect(page).toHaveTitle(`${named.label} · CCATS`);
	await expect(
		page.locator('main').getByRole('link', { name: 'Catalogue', exact: true })
	).toHaveCount(0);
	const table = page.getByRole('table');
	await expect(table).toContainText(named.ra.toFixed(5));
	await expect(table).toContainText('Right ascension');
	await expect(table).toContainText('distance_50');

	for (const cluster of special) {
		const response = await page.request.get(`/cluster/${cluster.id}`);
		expect(response.status(), cluster.id).toBe(200);
	}
});

test('the NGC 6709 page does not embed or display its raw underscored name', async ({ page }) => {
	const response = await page.goto('/cluster/ngc-6709');
	expect(response?.status()).toBe(200);
	await expect(page.locator('h1')).toHaveText('NGC 6709');
	await expect(page).toHaveTitle('NGC 6709 · CCATS');
	expect(await page.locator('body').innerText()).not.toContain('NGC_6709');
	expect(await page.content()).not.toContain('NGC_6709');
});

test('an entry without a name explains its position-based label', async ({ page }) => {
	const catalogue = await clusters(page);
	const unnamed = pick(catalogue, (cluster) => cluster.name === null);

	await page.goto(`/cluster/${unnamed.id}`);
	await expect(page.locator('h1')).toHaveText(unnamed.label);
	await expect(page.locator('main')).toContainText('This entry has no name in the catalogue.');
});

test('the results can be sorted by a parameter in both directions', async ({ page }) => {
	const catalogue = await clusters(page);
	await page.goto('/');
	await page.getByRole('searchbox').fill('ccats');
	await expect(page.locator('tbody tr')).toHaveCount(100);

	const heading = page.getByRole('button', { name: 'Distance (pc)', exact: true });
	const firstDistance = page.locator('tbody tr').first().locator('td').nth(5);
	const values = catalogue
		.filter((cluster) =>
			cluster.label
				.toLowerCase()
				.replace(/[^a-z0-9+]/g, '')
				.includes('ccats')
		)
		.map((cluster) => cluster.distance_50);

	await heading.click();
	await expect(firstDistance).toHaveText(distance(Math.min(...values)));
	let shown = (await page.locator('tbody tr td:nth-child(6)').allTextContents()).map((text) =>
		Number(text.replaceAll(',', ''))
	);
	expect(shown.every((value, index) => index === 0 || shown[index - 1] <= value)).toBeTruthy();

	await heading.click();
	await expect(firstDistance).toHaveText(distance(Math.max(...values)));
	shown = (await page.locator('tbody tr td:nth-child(6)').allTextContents()).map((text) =>
		Number(text.replaceAll(',', ''))
	);
	expect(shown.every((value, index) => index === 0 || shown[index - 1] >= value)).toBeTruthy();
});

test('the colour scheme can be switched and survives a reload', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'light' });
	await page.goto('/');
	await expect(page.locator('html')).not.toHaveClass(/dark/);

	await page.getByRole('button', { name: 'Switch to dark theme' }).click();
	await expect(page.locator('html')).toHaveClass(/dark/);
	expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('dark');
	await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();

	await page.reload();
	await expect(page.locator('html')).toHaveClass(/dark/);
});

test('the About page and the standalone 3D figure are reachable', async ({ page }) => {
	await page.goto('/about');
	await expect(page).toHaveTitle('About · CCATS');
	await expect(page.locator('article h1')).toBeVisible();

	await page.goto('/');
	const navigation = page.getByRole('navigation', { name: 'Main' });
	await navigation.getByRole('link', { name: 'Explore in 3D' }).click();
	await expect(page).toHaveURL(/\/explore$/);
	await expect(page).toHaveTitle('CCATS: star clusters in Gaia DR4');
});

test('the .html Explore address redirects to the clean URL', async ({ page }) => {
	await page.goto('/explore.html');
	await expect(page).toHaveURL(/\/explore$/);
	await expect(page).toHaveTitle('CCATS: star clusters in Gaia DR4');
});

test('pages share Open Graph metadata and the social image', async ({ page }) => {
	await page.goto('/about');
	await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
		'content',
		'About - CCATS'
	);
	await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute('content', 'CCATS');
	await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
		'content',
		/\/opengraph\.png$/
	);
	await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute('content', '2560');
	await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute('content', '1440');
	await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', /\/about$/);

	await page.goto('/cluster/ngc-6709');
	await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
		'content',
		'NGC 6709 - CCATS'
	);

	await page.goto('/explore');
	await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
		'content',
		'Explore - CCATS'
	);
	await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
		'content',
		'https://ccats.io/explore'
	);

	const image = await page.request.get('/opengraph.png');
	expect(image.status()).toBe(200);
	expect(image.headers()['content-type']).toMatch(/^image\/png\b/);
});

test('an unknown address returns a rendered 404 page', async ({ page }) => {
	const response = await page.goto('/cluster/there-is-no-such-entry');
	expect(response?.status()).toBe(404);
	await expect(page.locator('h1')).toHaveText('404');
	await expect(page.getByRole('link', { name: 'Search the catalogue' })).toBeVisible();
});

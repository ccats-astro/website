import { expect, test } from '@playwright/test';

test('the panel experiment explains how to generate missing optional data', async ({ page }) => {
	await page.route('**/experiment/panels-manifest.json', (route) =>
		route.fulfill({ status: 404, contentType: 'text/plain', body: 'Not found' })
	);
	await page.goto('/plot-experiment');
	await expect(page.getByRole('alert')).toContainText('npm run experiment:data');
	await expect(page.getByRole('alert')).toContainText('data/members.parquet');
	await page.goto('/plot-experiment/panels');
	await expect(page.getByRole('alert')).toContainText('npm run experiment:data');
	await expect(page.getByRole('alert')).toContainText('data/members.parquet');
});

test('four LayerCake panels link hover, reveal source IDs and support dark mode', async ({
	page,
	request
}) => {
	test.setTimeout(120_000);
	const manifest = await request.get('/experiment/panels-manifest.json');
	if (!manifest.ok()) {
		test.skip(true, 'Optional panel experiment data has not been generated');
		return;
	}

	await page.goto('/plot-experiment');
	const webgl = await page.evaluate(() => {
		const canvas = document.createElement('canvas');
		return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
	});
	if (!webgl) {
		test.skip(true, 'WebGL is unavailable in this browser');
		return;
	}

	const manifestData = (await manifest.json()) as {
		idBytes: number;
		stride: number;
		columns: string[];
		clusters: { id: string; n: number; file: string }[];
	};
	const cluster = manifestData.clusters[0];
	const response = await request.get(`/experiment/${cluster.file}`);
	const binary = await response.body();
	const values = new Float32Array(
		binary.buffer,
		binary.byteOffset + cluster.n * manifestData.idBytes,
		cluster.n * manifestData.stride
	);
	const xIndex = manifestData.columns.indexOf('bp_rp');
	const yIndex = manifestData.columns.indexOf('phot_g_mean_mag');
	let sum = 0;
	let count = 0;
	let brightMinimum = Number.POSITIVE_INFINITY;
	let brightMaximum = Number.NEGATIVE_INFINITY;
	for (let index = 0; index < cluster.n; index += 1) {
		const offset = index * manifestData.stride;
		const x = values[offset + xIndex];
		const y = values[offset + yIndex];
		if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
		sum += x;
		count += 1;
		if (y < 18) {
			brightMinimum = Math.min(brightMinimum, x);
			brightMaximum = Math.max(brightMaximum, x);
		}
	}
	const mean = sum / count;
	const brightRange = brightMaximum - brightMinimum;
	const width = Number.isFinite(brightRange) ? Math.max(2, brightRange) : 2;
	const expectedDomain = `${mean - width / 2},${mean + width / 2}`;

	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(error.message));
	await expect(page.locator('canvas')).toHaveCount(4, { timeout: 120_000 });
	await expect(page.getByTestId('plot-shell').nth(3)).toHaveAttribute(
		'data-x-domain',
		expectedDomain
	);
	expect(
		await page
			.getByTestId('plot-shell')
			.first()
			.evaluate((element) => getComputedStyle(element).borderTopWidth)
	).toBe('0px');
	await expect(page.getByTestId('source-key')).toContainText('Hover a star');

	const firstPanel = page.locator('canvas').first();
	await firstPanel.scrollIntoViewIfNeeded();
	const bounds = await firstPanel.boundingBox();
	if (!bounds) throw new Error('The first panel has no bounding box.');
	await page.mouse.move(bounds.x + bounds.width * 0.55, bounds.y + bounds.height * 0.55);
	const key = page.getByTestId('source-key');
	await expect(key).toContainText('source_id:');
	expect(await key.textContent()).toMatch(/source_id: \d{10,}/);

	const markers = page.locator('.marker');
	expect(await markers.count()).toBeGreaterThan(0);
	const indices = await markers.evaluateAll((elements) =>
		elements.map((element) => element.getAttribute('data-member-index'))
	);
	expect(new Set(indices).size).toBe(1);
	const readouts = await page.locator('.readout.source-id').allTextContents();
	expect(readouts.length).toBeGreaterThan(0);
	for (const readout of readouts) expect(readout).toMatch(/^source_id: \d+$/);

	await page.getByRole('button', { name: 'Switch to dark theme' }).click();
	await expect(page.locator('html')).toHaveClass(/dark/);
	await expect(page.getByTestId('plot-shell').first()).toHaveCSS(
		'background-color',
		'rgb(10, 10, 10)'
	);
	await page.getByRole('button', { name: 'Switch to light theme' }).click();
	await expect(page.getByTestId('plot-shell').first()).toHaveCSS(
		'background-color',
		'rgb(255, 255, 255)'
	);

	await page.getByLabel('Cluster').selectOption('ngc-104');
	await expect(page.locator('main')).toContainText('77,658 members');
	await expect(page.locator('canvas')).toHaveCount(4, { timeout: 120_000 });
	await expect(page.getByRole('alert')).toHaveCount(0);
	expect(errors).toEqual([]);
});

test('the panels alias shows the same four-panel experiment', async ({ page, request }) => {
	const manifest = await request.get('/experiment/panels-manifest.json');
	if (!manifest.ok()) {
		test.skip(true, 'Optional panel experiment data has not been generated');
		return;
	}
	await page.goto('/plot-experiment/panels');
	const webgl = await page.evaluate(() => {
		const canvas = document.createElement('canvas');
		return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
	});
	if (!webgl) {
		test.skip(true, 'WebGL is unavailable in this browser');
		return;
	}
	await expect(page.locator('canvas')).toHaveCount(4, { timeout: 120_000 });
	await expect(page.getByTestId('source-key')).toBeVisible();
});

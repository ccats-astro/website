import { expect, test } from '@playwright/test';

test('the comparison explains how to generate missing optional data', async ({ page }) => {
	await page.route('**/experiment/panels-manifest.json', (route) =>
		route.fulfill({ status: 404, contentType: 'text/plain', body: 'Not found' })
	);
	await page.goto('/plot-experiment/compare');
	await expect(page.getByRole('alert')).toContainText('npm run experiment:data');
	await expect(page.getByRole('alert')).toContainText('data/members.parquet');
});

test('comparison renderers show source IDs and cannot pan or zoom', async ({ page, request }) => {
	test.setTimeout(120_000);
	const manifest = await request.get('/experiment/panels-manifest.json');
	if (!manifest.ok()) {
		test.skip(true, 'Optional experiment data has not been generated');
		return;
	}

	await page.goto('/plot-experiment/compare');
	const webgl = await page.evaluate(() => {
		const canvas = document.createElement('canvas');
		return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
	});
	if (!webgl) {
		test.skip(true, 'WebGL is unavailable in this browser');
		return;
	}

	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(error.message));
	const drawTime = page.getByTestId('draw-time');
	await expect(drawTime).toContainText('ms', { timeout: 120_000 });
	await expect(page.locator('canvas')).toHaveCount(1);
	await expect(page.locator('main')).toContainText('118,121 members');

	const canvas = page.locator('canvas');
	await canvas.scrollIntoViewIfNeeded();
	const bounds = await canvas.boundingBox();
	if (!bounds) throw new Error('The comparison canvas has no bounding box.');
	await page.mouse.move(bounds.x + bounds.width * 0.55, bounds.y + bounds.height * 0.7);
	await expect(page.getByTestId('source-key')).toContainText('source_id:');
	expect(await page.getByTestId('source-key').textContent()).toMatch(/source_id: \d{10,}/);
	await expect(page.locator('main')).toContainText('source_id:');

	await page.getByLabel('Renderer').selectOption('layercake');
	await expect(page.locator('main')).toContainText('Pan and zoom are disabled');
	await expect(drawTime).toContainText('ms', { timeout: 120_000 });
	await expect(page.locator('canvas')).toHaveCount(1);
	await expect(page.getByRole('alert')).toHaveCount(0);

	await page.getByLabel('Renderer').selectOption('regl');
	await expect(page.locator('main')).toContainText('Pan and zoom are disabled');
	await expect(drawTime).toContainText('ms', { timeout: 120_000 });
	const axes = page.locator('svg.axes');
	const before = await axes.textContent();
	const fixedBounds = await canvas.boundingBox();
	if (!fixedBounds) throw new Error('The fixed-camera canvas has no bounding box.');
	await page.mouse.move(
		fixedBounds.x + fixedBounds.width * 0.5,
		fixedBounds.y + fixedBounds.height * 0.5
	);
	await page.mouse.wheel(0, -400);
	await page.mouse.down();
	await page.mouse.move(
		fixedBounds.x + fixedBounds.width * 0.65,
		fixedBounds.y + fixedBounds.height * 0.65,
		{ steps: 5 }
	);
	await page.mouse.up();
	await page.waitForTimeout(300);
	expect(await axes.textContent()).toBe(before);

	await page.getByLabel('Cluster').selectOption('ngc-104');
	await expect(page.locator('main')).toContainText('77,658 members');
	await expect(drawTime).toContainText('ms', { timeout: 120_000 });
	await expect(page.getByRole('alert')).toHaveCount(0);
	expect(errors).toEqual([]);
});

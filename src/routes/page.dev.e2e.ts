import { expect, test } from '@playwright/test';

test('the clean Explore address serves the standalone figure during development', async ({
	page
}) => {
	const response = await page.goto('/explore');
	expect(response?.status()).toBe(200);
	await expect(page).toHaveURL(/\/explore$/);
	await expect(page).toHaveTitle('CCATS: star clusters in Gaia DR4');
});

test('the .html Explore address redirects to the clean URL during development', async ({
	page
}) => {
	await page.goto('/explore.html');
	await expect(page).toHaveURL(/\/explore$/);
	await expect(page).toHaveTitle('CCATS: star clusters in Gaia DR4');
});

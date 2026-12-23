import { defineConfig } from '@playwright/test';

export default defineConfig({
	webServer: {
		command: 'PUBLIC_EARLY_VERSION=true npm run build && npm run preview -- --port 4174',
		port: 4174
	},
	use: { baseURL: 'http://localhost:4174' },
	testMatch: '**/*.early.e2e.{ts,js}'
});

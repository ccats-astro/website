import { defineConfig } from '@playwright/test';

export default defineConfig({
	webServer: {
		command: 'PUBLIC_EARLY_VERSION=false npm run build && npm run preview',
		port: 4173
	},
	use: { baseURL: 'http://localhost:4173' },
	testMatch: '**/*.e2e.{ts,js}',
	testIgnore: ['**/*.early.e2e.{ts,js}', '**/*.dev.e2e.{ts,js}']
});

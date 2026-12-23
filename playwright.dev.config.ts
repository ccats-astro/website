import { defineConfig } from '@playwright/test';

export default defineConfig({
	webServer: {
		command: 'npm run dev -- --port 4175 --bypass-lock',
		port: 4175
	},
	use: { baseURL: 'http://localhost:4175' },
	testMatch: '**/*.dev.e2e.{ts,js}'
});

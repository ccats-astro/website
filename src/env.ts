import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	PUBLIC_EARLY_VERSION: {
		public: true,
		static: true,
		description:
			'Show the early-version stub and disable catalogue-driven routes and data loading.',
		schema: (value) => value !== 'false'
	}
});

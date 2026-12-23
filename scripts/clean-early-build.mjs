import { rm } from 'node:fs/promises';
import { loadEnv } from 'vite';

const mode = process.argv[2] ?? 'production';
const env = loadEnv(mode, process.cwd(), 'PUBLIC_');

if (env.PUBLIC_EARLY_VERSION !== 'false') {
	await Promise.all(
		[
			'build/cluster',
			'build/data',
			'build/experiment',
			'build/plot-experiment',
			'build/plot-experiment.html'
		].map((path) => rm(path, { recursive: true, force: true }))
	);
	console.log('Early version enabled: removed disabled catalogue and plotting artifacts.');
}

<script lang="ts">
	import '@fontsource-variable/roboto/index.css';
	import './layout.css';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import { asset } from '$app/paths';
	import { page } from '$app/state';
	import { SITE } from '#lib/site.js';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	function getClusterLabel(data: App.PageData): string | null {
		const record = data as Record<string, unknown>;
		const cluster: unknown = record.cluster;

		if (typeof cluster !== 'object' || cluster === null || !('label' in cluster)) {
			return null;
		}

		return typeof cluster.label === 'string' ? cluster.label : null;
	}

	const title = $derived.by(() => {
		if (page.error) return `Page not found - ${SITE.name}`;

		if (page.route.id === '/cluster/[slug]') {
			const label = getClusterLabel(page.data);
			if (label !== null) return `${label} - ${SITE.name}`;
		}

		if (page.route.id === '/') return `Catalogue - ${SITE.name}`;
		if (page.route.id === '/about') return `About - ${SITE.name}`;
		if (page.route.id === '/explore') return `Explore - ${SITE.name}`;
		if (page.route.id?.startsWith('/plot-experiment')) {
			return `Plotting experiment - ${SITE.name}`;
		}

		return `Page not found - ${SITE.name}`;
	});
	const url = $derived(new URL(page.url.pathname, SITE.origin).href);
	const image = $derived(new URL(asset('opengraph.png'), page.url.href).href);
	const imageAlt = 'A bright blue star cluster beside a golden spiral galaxy.';
</script>

<svelte:head>
	<link rel="icon" type="image/svg+xml" href={asset('favicon.svg')} />
	<meta property="og:site_name" content={SITE.name} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={SITE.description} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={url} />
	<meta property="og:image" content={image} />
	<meta property="og:image:width" content="2560" />
	<meta property="og:image:height" content="1440" />
	<meta property="og:image:alt" content={imageAlt} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={SITE.description} />
	<meta name="twitter:image" content={image} />
	<meta name="twitter:image:alt" content={imageAlt} />
</svelte:head>

<div class="flex min-h-svh flex-col">
	<a
		href="#main"
		class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:rounded-md focus:bg-page focus:px-4 focus:py-2 focus:text-ink"
	>
		Skip to content
	</a>
	<Header />
	<main id="main" class="flex-1">{@render children()}</main>
	<Footer total={data.total} generated={data.generated} year={data.year} />
</div>

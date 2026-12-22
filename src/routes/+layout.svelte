<script lang="ts">
	import '@fontsource-variable/roboto/index.css';
	import './layout.css';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import { asset } from '$app/paths';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" type="image/svg+xml" href={asset('favicon.svg')} />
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

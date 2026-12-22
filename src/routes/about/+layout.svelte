<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { ABOUT_PAGES } from '#lib/about.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	/**
	 * The page being read, or null on the index of the About section.
	 *
	 * SvelteKit gives a layout only its data and its children, so the title of
	 * the page does not reach this layout as a prop. ABOUT_PAGES is made from
	 * the plugin data of every About page, so the page is found in it by its
	 * address.
	 */
	const current = $derived(ABOUT_PAGES.find((entry) => entry.href === page.url.pathname) ?? null);
</script>

<svelte:head>
	{#if current !== null}
		<title>{current.title} · CCATS</title>
	{/if}
</svelte:head>

<div class="mx-auto w-full max-w-content px-4 py-10 sm:px-6 sm:py-14">
	<div>
		{#if current !== null}
			<nav aria-label="Breadcrumb" class="mb-6 text-sm text-soft">
				<ol class="flex flex-wrap items-center">
					<li><a href={resolve('/about')} class="hover:text-ink">About</a></li>
					<li aria-current="page" class="flex items-center">
						<span aria-hidden="true" class="mx-2">/</span>
						{current.title}
					</li>
				</ol>
			</nav>
		{/if}

		<article class="about">{@render children()}</article>
	</div>
</div>

<style>
	/*
	 * The HTML inside the article comes from the markdown pages, so it is not
	 * known to this component and is styled with global selectors under
	 * .about. The rules are in the components layer, so that a page can still
	 * change a detail with a utility.
	 */
	@layer components {
		.about :global(h1) {
			font-size: 1.875rem;
			line-height: 2.25rem;
			font-weight: 400;
			letter-spacing: -0.025em;
			color: var(--ink);
		}

		.about :global(h2) {
			margin-top: 2rem;
			font-size: 1.25rem;
			line-height: 1.75rem;
			font-weight: 500;
			color: var(--ink);
		}

		.about :global(h3) {
			margin-top: 1.5rem;
			font-size: 1.125rem;
			line-height: 1.75rem;
			font-weight: 500;
			color: var(--ink);
		}

		.about :global(h4) {
			margin-top: 1.5rem;
			font-weight: 500;
			color: var(--ink);
		}

		/* Blocks follow each other with a space above. */
		.about :global(p),
		.about :global(ul),
		.about :global(ol),
		.about :global(table),
		.about :global(blockquote),
		.about :global(figure),
		.about :global(pre),
		.about :global(hr) {
			margin-top: 1rem;
		}

		.about :global(ul) {
			list-style-type: disc;
			padding-left: 1.5rem;
		}

		.about :global(ol) {
			list-style-type: decimal;
			padding-left: 1.5rem;
		}

		.about :global(li) {
			margin-top: 0.25rem;
		}

		.about :global(li > ul),
		.about :global(li > ol) {
			margin-top: 0.25rem;
			margin-bottom: 0.25rem;
		}

		.about :global(li::marker) {
			color: var(--soft);
		}

		/* A paragraph inside a list item or a quotation sits closer to what is above it. */
		.about :global(li > p),
		.about :global(blockquote > p) {
			margin-top: 0.25rem;
		}

		/* The links that the anchors plugin wraps around the text of a heading */
		.about :global(h1 > a),
		.about :global(h2 > a),
		.about :global(h3 > a),
		.about :global(h4 > a) {
			color: inherit;
			text-decoration: none;
		}

		.about :global(a) {
			color: var(--accent);
			text-decoration: underline;
		}

		.about :global(a:hover) {
			color: var(--ink);
		}

		.about :global(code) {
			font-size: 0.875em;
			background-color: var(--tint);
			padding: 0.125rem 0.375rem;
			border-radius: 0.25rem;
		}

		.about :global(pre) {
			font-size: 0.875rem;
			line-height: 1.5;
			background-color: var(--tint);
			padding: 0.75rem 1rem;
			border-radius: 0.25rem;
			overflow-x: auto;
		}

		.about :global(pre > code) {
			font-size: inherit;
			background: none;
			padding: 0;
		}

		.about :global(table) {
			width: 100%;
			font-size: 0.875rem;
			border-collapse: collapse;
		}

		.about :global(th),
		.about :global(td) {
			padding: 0.5rem 0.75rem;
			border-bottom: 1px solid var(--line);
			text-align: left;
		}

		.about :global(th) {
			background-color: var(--tint);
			font-weight: 500;
			color: var(--soft);
		}

		.about :global(blockquote) {
			padding-left: 1rem;
			border-left: 2px solid var(--line);
			color: var(--soft);
		}

		.about :global(hr) {
			border: 0;
			border-top: 1px solid var(--line);
		}

		.about :global(figcaption) {
			margin-top: 0.5rem;
			font-size: 0.875rem;
			color: var(--soft);
		}

		@media (min-width: 40rem) {
			.about :global(h1) {
				font-size: 2.25rem;
				line-height: 2.5rem;
			}
		}
	}
</style>

<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import ThemeToggle from '#lib/components/ThemeToggle.svelte';
	import { getExploreHref } from '#lib/explore.js';

	const pathname = $derived(page.url.pathname);
	const exploreHref = getExploreHref();

	/** The catalogue is the home page and the pages of its entries. */
	const catalogueIsCurrent = $derived(pathname === '/' || pathname.startsWith('/cluster'));
	const aboutIsCurrent = $derived(pathname.startsWith('/about'));
</script>

<header class="border-b border-line">
	<div
		class="mx-auto flex w-full max-w-content flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-4 sm:px-6"
	>
		<a href={resolve('/')}>
			<span class="block text-lg font-medium text-ink">CCATS</span>
			<span class="block text-xs text-soft">
				The Catalogue of Clusters, Associations, and Tidal Streams
			</span>
		</a>
		<nav aria-label="Main" class="flex items-center gap-3 sm:gap-4">
			<ul class="flex items-center gap-4 sm:gap-6">
				<li>
					<a
						href={resolve('/')}
						aria-current={catalogueIsCurrent ? 'page' : undefined}
						class={['text-base', catalogueIsCurrent ? 'text-ink' : 'text-soft hover:text-ink']}
					>
						Catalogue
					</a>
				</li>
				<li>
					<a
						href={resolve('/about')}
						aria-current={aboutIsCurrent ? 'page' : undefined}
						class={['text-base', aboutIsCurrent ? 'text-ink' : 'text-soft hover:text-ink']}
					>
						About
					</a>
				</li>
			</ul>
			<a
				href={exploreHref}
				data-sveltekit-reload
				rel="external"
				class="inline-flex h-9 items-center rounded-md bg-accent px-4 text-base font-medium whitespace-nowrap text-on-accent hover:opacity-90"
			>
				Explore in 3D
			</a>
			<ThemeToggle />
		</nav>
	</div>
</header>

<script lang="ts">
	import { ABOUT_PAGES } from '#lib/about.js';
	import { resolve } from '$app/paths';
</script>

<svelte:head>
	<title>About · CCATS</title>
</svelte:head>

<h1>About the catalogue</h1>

<p>
	These pages describe what the catalogue contains, what its parameters mean, and how to use this
	website.
</p>

<ul class="mt-6 list-none space-y-4 pl-0">
	{#each ABOUT_PAGES as item (item.href)}
		<li>
			<a href={resolve(item.href)} class="font-medium text-accent">{item.title}</a>
			{#if item.summary !== null}
				<p class="mt-1 text-sm text-soft">{item.summary}</p>
			{/if}
		</li>
	{/each}
</ul>

<script lang="ts">
	import { resolve } from '$app/paths';
	import { formatFixed } from '#lib/format.js';

	interface Props {
		total: number | null;
		generated: string | null;
		year: number;
	}

	let { total, generated, year }: Props = $props();

	/** The day the catalogue file was made, in words. */
	const generatedDate = $derived(
		generated === null
			? null
			: new Date(generated + 'T00:00:00Z').toLocaleDateString('en-GB', {
					day: 'numeric',
					month: 'long',
					year: 'numeric',
					timeZone: 'UTC'
				})
	);
</script>

<footer class="border-t border-line">
	<div
		class="mx-auto flex w-full max-w-content flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-6 text-sm text-soft sm:px-6"
	>
		<p>© The CCATS Project {year}.</p>
		{#if total !== null && generated !== null && generatedDate !== null}
			<p>{formatFixed(total, 0, true)} entries · Generated on {generatedDate}.</p>
		{/if}
		<ul class="flex items-center gap-4">
			<li><a href={resolve('/about')} class="text-accent hover:underline">About</a></li>
			<li>
				<a href="https://zenodo.org/records/25562149" class="text-accent hover:underline">
					Download
				</a>
			</li>
		</ul>
	</div>
</footer>

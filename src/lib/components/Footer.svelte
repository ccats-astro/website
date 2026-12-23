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
			<li>
				<a
					href="https://github.com/ccats-astro"
					class="inline-flex items-center gap-1.5 text-accent hover:underline"
				>
					<svg
						class="h-4 w-4 shrink-0"
						fill="currentColor"
						aria-hidden="true"
						focusable="false"
						viewBox="0 0 16 16"
					>
						<path
							d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656"
						/>
					</svg>
					GitHub
				</a>
			</li>
		</ul>
	</div>
</footer>

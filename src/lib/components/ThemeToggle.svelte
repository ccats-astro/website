<script lang="ts">
	/**
	 * Switches between the light and the dark theme.
	 *
	 * Which icon and which name are shown follows the theme through CSS only,
	 * so that the page as it is built is already right. The browser DOM and
	 * localStorage are only touched when the button is clicked, never while the
	 * page is rendered on the server.
	 */
	function onclick() {
		const dark = document.documentElement.classList.toggle('dark');
		try {
			localStorage.setItem('theme', dark ? 'dark' : 'light');
		} catch {
			// The choice cannot be saved, for example in private mode. The theme
			// still changes for this page.
		}
	}
</script>

<button
	type="button"
	{onclick}
	class="inline-flex h-10 w-10 items-center justify-center rounded-md text-soft hover:bg-tint hover:text-ink"
>
	<!-- In the light theme: switch to the dark one -->
	<svg
		class="h-5 w-5 dark:hidden"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="1.5"
		aria-hidden="true"
	>
		<path
			d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z"
		/>
	</svg>
	<span class="sr-only dark:hidden">Switch to dark theme</span>

	<!-- In the dark theme: switch to the light one -->
	<svg
		class="hidden h-5 w-5 dark:inline"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="1.5"
		aria-hidden="true"
	>
		<path
			d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z"
		/>
	</svg>
	<span class="sr-only hidden dark:inline">Switch to light theme</span>
</button>

<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import LayerCakePlot from '#lib/experiment/LayerCakePlot.svelte';
	import { extractPlot } from '#lib/experiment/data.js';
	import {
		PANEL_SPECS,
		panelRows,
		type PanelManifest,
		type PanelMemberData
	} from '#lib/experiment/panels-data.js';
	import { formatFixed } from '#lib/format.js';

	let manifest = $state<PanelManifest | null>(null);
	let member = $state<PanelMemberData | null>(null);
	let selectedClusterId = $state('ngc-5139');
	let loading = $state(true);
	let error = $state('');
	let hoveredIndex = $state<number | null>(null);
	let drawTimes = $state<Record<string, number>>({});
	let loadVersion = 0;

	const selected = $derived(
		manifest?.clusters.find((cluster) => cluster.id === selectedClusterId) ?? manifest?.clusters[0]
	);
	const panels = $derived.by(() => {
		const current = member;
		if (!current) return [];
		return PANEL_SPECS.map((definition) => {
			const data = extractPlot(current, definition.spec);
			return {
				...definition,
				data,
				rows: panelRows(data, current.sourceIds)
			};
		});
	});
	const hoveredSourceId = $derived(
		member && hoveredIndex !== null ? member.sourceIds[hoveredIndex]?.toString() : null
	);

	function message(cause: unknown): string {
		return cause instanceof Error ? cause.message : String(cause);
	}

	function showError(text: string) {
		error = text;
		loading = false;
	}

	function fileUrl(filename: string): URL {
		const page = `${window.location.origin}${window.location.pathname.replace(/\/+$/, '')}`;
		return new URL(`../experiment/${filename}`, page);
	}

	async function loadCluster(id: string) {
		if (!manifest) return;
		const cluster = manifest.clusters.find((candidate) => candidate.id === id);
		if (!cluster) {
			showError(`Unknown experiment cluster: ${id}.`);
			return;
		}
		const version = ++loadVersion;
		loading = true;
		error = '';
		hoveredIndex = null;
		drawTimes = {};
		member = null;
		const started = performance.now();
		try {
			const response = await fetch(fileUrl(cluster.file));
			if (!response.ok) {
				throw new Error(
					'Experiment data is unavailable. Run `npm run experiment:data` with data/members.parquet present, then reload.'
				);
			}
			const buffer = await response.arrayBuffer();
			const idBytes = manifest.idBytes * cluster.n;
			const expectedBytes = idBytes + cluster.n * manifest.stride * 4;
			if (manifest.idBytes !== 8 || buffer.byteLength !== expectedBytes) {
				throw new Error('The experiment data has an invalid byte length.');
			}
			if (version !== loadVersion) return;
			member = {
				cluster,
				manifest,
				values: new Float32Array(buffer, idBytes, cluster.n * manifest.stride),
				sourceIds: new BigUint64Array(buffer, 0, cluster.n),
				loadMs: performance.now() - started
			};
		} catch (cause) {
			if (version === loadVersion) error = message(cause);
		} finally {
			if (version === loadVersion) loading = false;
		}
	}

	async function loadManifest() {
		const probe = document.createElement('canvas');
		const gl = probe.getContext('webgl2') ?? probe.getContext('webgl');
		gl?.getExtension('WEBGL_lose_context')?.loseContext();
		if (!gl) {
			showError('WebGL is not available in this browser, so the plotting experiment cannot run.');
			return;
		}

		loading = true;
		try {
			const response = await fetch(fileUrl('panels-manifest.json'));
			if (!response.ok) {
				throw new Error(
					'Experiment data is unavailable. Run `npm run experiment:data` with data/members.parquet present, then reload.'
				);
			}
			const value = (await response.json()) as PanelManifest;
			if (value.format !== 'ccats-plot-experiment-panels-v1' || value.idBytes !== 8) {
				throw new Error('The experiment data format is not recognised.');
			}
			if (value.clusters.length === 0) throw new Error('The experiment manifest has no clusters.');
			manifest = value;
			selectedClusterId = value.clusters[0].id;
			await loadCluster(selectedClusterId);
		} catch (cause) {
			showError(message(cause));
		}
	}

	function chooseCluster(event: Event) {
		selectedClusterId = (event.currentTarget as HTMLSelectElement).value;
		void loadCluster(selectedClusterId);
	}

	function setHover(index: number | null) {
		hoveredIndex = index;
	}

	function recordDraw(id: string, milliseconds: number) {
		drawTimes = { ...drawTimes, [id]: milliseconds };
	}

	onMount(() => {
		void loadManifest();
	});
</script>

<svelte:head>
	<title>LayerCake panel experiment · CCATS</title>
	<meta name="robots" content="noindex" />
	<meta
		name="description"
		content="Four linked LayerCake panels with browser-side rendering and source IDs revealed on hover."
	/>
</svelte:head>

<div class="mx-auto w-full max-w-content px-4 py-10 sm:px-6 sm:py-14">
	<h1 class="text-3xl font-normal tracking-tight text-ink sm:text-4xl">
		LayerCake panel experiment
	</h1>
	<p class="mt-4 max-w-prose text-soft">
		Four linked panels using real CCATS member data. Hover a star to mark it in every panel and
		reveal its <code>source_id</code> in the key. No lasso selection is used.
	</p>

	{#if manifest}
		<div class="mt-6 flex flex-wrap items-end gap-4">
			<label class="text-sm font-medium text-ink">
				Cluster
				<select
					class="ml-2 rounded-md border border-line bg-page px-3 py-2 text-ink"
					value={selectedClusterId}
					onchange={chooseCluster}
					disabled={loading}
				>
					{#each manifest.clusters as cluster (cluster.id)}
						<option value={cluster.id}>{cluster.label} ({formatFixed(cluster.n, 0, true)})</option>
					{/each}
				</select>
			</label>
			{#if selected}
				<a
					href={resolve('/cluster/[slug]', { slug: selected.id })}
					class="pb-2 text-sm text-accent hover:underline"
				>
					Open catalogue page
				</a>
			{/if}
		</div>
	{/if}

	{#if error}
		<p role="alert" class="mt-6 rounded-md bg-tint px-4 py-3 text-sm text-ink">{error}</p>
	{/if}

	<section
		class="mt-6 rounded-md border border-line bg-tint px-4 py-3"
		aria-label="Hovered star key"
	>
		<h2 class="text-sm font-medium text-ink">Key</h2>
		<div
			class="mt-1 flex flex-wrap items-center gap-2 text-sm"
			aria-live="polite"
			data-testid="source-key"
		>
			<span class="inline-block h-3 w-3 rounded-full bg-accent" aria-hidden="true"></span>
			{#if hoveredIndex === null || !member}
				<span class="text-soft">Hover a star to reveal its <code>source_id</code>.</span>
			{:else}
				<span>source_id: <code class="font-medium text-ink">{hoveredSourceId}</code></span>
				<span class="text-soft">
					· member {formatFixed(hoveredIndex + 1, 0, true)} of
					{formatFixed(member.cluster.n, 0, true)}
				</span>
			{/if}
		</div>
	</section>

	<p aria-live="polite" class="mt-4 text-sm text-soft">
		{#if loading}
			Loading experiment data…
		{:else if member}
			{formatFixed(member.cluster.n, 0, true)} members · data load {member.loadMs.toFixed(1)} ms
		{/if}
	</p>

	{#if member && panels.length > 0 && !loading}
		<div class="mt-6 grid gap-6 lg:grid-cols-2">
			{#each panels as panel (panel.id)}
				<section aria-label={panel.label}>
					<h2 class="mb-2 text-base font-medium text-ink">{panel.label}</h2>
					<LayerCakePlot
						rows={panel.rows}
						count={panel.data.count}
						xDomain={panel.data.xDomain}
						yDomain={panel.data.yDomain}
						spec={panel.spec}
						label={member.cluster.label}
						plotName={panel.label}
						note="Linked hover across all four panels."
						highlightedIndex={hoveredIndex}
						onHover={setHover}
						onDraw={(milliseconds: number) => recordDraw(panel.id, milliseconds)}
					/>
					<p class="mt-1 text-xs text-soft" data-testid="draw-{panel.id}">
						Initial draw after setup: {drawTimes[panel.id]?.toFixed(1) ?? '…'} ms
					</p>
				</section>
			{/each}
		</div>
	{/if}

	<p class="mt-6 max-w-prose text-xs text-soft">
		All axes show the full finite range, with small padding, except the CMD colour axis. That axis
		is centered on mean BP−RP, is at least 2 mag wide, and takes its width from the BP−RP range of
		stars with G &lt; 18. Timings are indicative for this browser only and exclude data loading,
		shared plot preparation, row conversion and hover-index construction.
	</p>
</div>

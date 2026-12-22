<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import ReglPlot from '#lib/experiment/ReglPlot.svelte';
	import LayerCakePlot from '#lib/experiment/LayerCakePlot.svelte';
	import { COLOR_MAGNITUDE, extractPlot } from '#lib/experiment/data.js';
	import {
		panelRows,
		type PanelManifest,
		type PanelMemberData
	} from '#lib/experiment/panels-data.js';
	import { formatFixed } from '#lib/format.js';

	type Library = 'regl' | 'layercake';

	let manifest = $state<PanelManifest | null>(null);
	let member = $state<PanelMemberData | null>(null);
	let selectedClusterId = $state('ngc-5139');
	let library = $state<Library>('regl');
	let loading = $state(true);
	let error = $state('');
	let drawMs = $state<number | null>(null);
	let hoveredIndex = $state<number | null>(null);
	let loadVersion = 0;

	const selected = $derived(
		manifest?.clusters.find((cluster) => cluster.id === selectedClusterId) ?? manifest?.clusters[0]
	);
	const plotData = $derived(member ? extractPlot(member, COLOR_MAGNITUDE) : null);
	const rows = $derived(
		plotData && member && library === 'layercake' ? panelRows(plotData, member.sourceIds) : []
	);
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
		drawMs = null;
		hoveredIndex = null;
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

	function chooseLibrary(event: Event) {
		library = (event.currentTarget as HTMLSelectElement).value as Library;
		drawMs = null;
		error = '';
		hoveredIndex = null;
	}

	function setHover(index: number | null) {
		hoveredIndex = index;
	}

	onMount(() => {
		void loadManifest();
	});
</script>

<svelte:head>
	<title>Renderer comparison · CCATS</title>
	<meta name="robots" content="noindex" />
	<meta
		name="description"
		content="A temporary browser-side comparison of two WebGL scatter renderers using CCATS member data."
	/>
</svelte:head>

<div class="mx-auto w-full max-w-content px-4 py-10 sm:px-6 sm:py-14">
	<h1 class="text-3xl font-normal tracking-tight text-ink sm:text-4xl">Renderer comparison</h1>
	<p class="mt-4 max-w-prose text-soft">
		Temporary comparison of <code>regl-scatterplot</code> and LayerCake using real CCATS member
		data. The four astrometric panels are available in the
		<a href={resolve('/plot-experiment')} class="text-accent hover:underline">main experiment</a>.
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
			<label class="text-sm font-medium text-ink">
				Renderer
				<select
					class="ml-2 rounded-md border border-line bg-page px-3 py-2 text-ink"
					value={library}
					onchange={chooseLibrary}
				>
					<option value="regl">regl-scatterplot</option>
					<option value="layercake">LayerCake + raw WebGL</option>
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
		{:else if member && plotData}
			{formatFixed(member.cluster.n, 0, true)} members · {formatFixed(plotData.count, 0, true)} finite
			points · data load {member.loadMs.toFixed(1)} ms · initial draw after setup
			<span data-testid="draw-time" class="font-medium text-ink">
				{drawMs === null ? '…' : `${drawMs.toFixed(1)} ms`}
			</span>
		{/if}
	</p>

	{#if plotData && member && !loading}
		<div class="mt-6">
			{#key `${library}:${member.cluster.id}`}
				{#if library === 'regl'}
					<ReglPlot
						data={plotData}
						spec={COLOR_MAGNITUDE}
						label={member.cluster.label}
						sourceIds={member.sourceIds}
						onHover={setHover}
						onDraw={(milliseconds: number) => (drawMs = milliseconds)}
						onError={showError}
					/>
				{:else}
					<LayerCakePlot
						{rows}
						count={plotData.count}
						xDomain={plotData.xDomain}
						yDomain={plotData.yDomain}
						spec={COLOR_MAGNITUDE}
						label={member.cluster.label}
						note="Pan and zoom are disabled."
						highlightedIndex={hoveredIndex}
						onHover={setHover}
						onDraw={(milliseconds: number) => (drawMs = milliseconds)}
					/>
				{/if}
			{/key}
		</div>
	{/if}

	<p class="mt-6 max-w-prose text-xs text-soft">
		Pan and zoom are disabled in both renderers. All axes show the full finite range except the CMD
		colour axis: it is centered on mean BP−RP, is at least 2 mag wide, and takes its width from the
		BP−RP range of stars with G &lt; 18. Timings are indicative for this browser only and exclude
		data loading, shared plot preparation, library setup, row conversion and hover-index
		construction.
	</p>
</div>

<script lang="ts">
	import { quadtree } from 'd3-quadtree';
	import { getLayerCakeContext } from 'layercake';
	import type { PlotRow, PlotSpec } from '#lib/experiment/data.js';

	type HoverRow = PlotRow & { memberIndex?: number; sourceId?: bigint };

	interface Props {
		spec: PlotSpec;
		rows?: HoverRow[];
		highlightedIndex?: number | null;
		onHover?: (index: number | null) => void;
	}

	let { spec, rows = undefined, highlightedIndex = null, onHover = undefined }: Props = $props();
	const k = getLayerCakeContext();

	let found = $state<HoverRow | null>(null);
	const rowData = $derived(rows ?? (k.data as HoverRow[]));
	const finder = $derived(
		quadtree<HoverRow>()
			.extent([
				[-1, -1],
				[k.width + 1, k.height + 1]
			])
			.x(k.xGet)
			.y(k.yGet)
			.addAll(rowData)
	);
	const highlighted = $derived(
		highlightedIndex === null
			? null
			: (rowData.find((row) => row.memberIndex === highlightedIndex) ?? null)
	);
	const active = $derived(found ?? highlighted);
	const marker = $derived(
		active
			? {
					x: Number(k.xGet(active)),
					y: Number(k.yGet(active)),
					index: active.memberIndex
				}
			: null
	);
	const readout = $derived(
		active?.sourceId !== undefined
			? `source_id: ${active.sourceId.toString()}`
			: active
				? `${spec.xLabel}: ${active.x.toFixed(3)} · ${spec.yLabel}: ${active.y.toFixed(3)}`
				: 'Hover a point for its values.'
	);

	function find(event: MouseEvent) {
		const [x, y] = k.pointer(event);
		const row = finder.find(x, y, 20);
		found = row ?? null;
		onHover?.(row?.memberIndex ?? null);
	}
</script>

<div class="hover-layer" onmousemove={find} aria-hidden="true"></div>
{#if marker}
	<div
		class="marker"
		style="left:{marker.x}px;top:{marker.y}px"
		data-member-index={marker.index}
		aria-hidden="true"
	></div>
{/if}
<p class={['readout', { 'source-id': active?.sourceId !== undefined }]}>{readout}</p>

<style>
	.hover-layer {
		position: absolute;
		inset: 0;
	}

	.marker {
		position: absolute;
		width: 10px;
		height: 10px;
		border: 2px solid var(--accent);
		border-radius: 50%;
		transform: translate(-50%, -50%);
		pointer-events: none;
	}

	.readout {
		position: absolute;
		top: 8px;
		right: 8px;
		margin: 0;
		padding: 4px 6px;
		background: color-mix(in srgb, var(--page) 88%, transparent);
		font-size: 12px;
		color: var(--soft);
		pointer-events: none;
	}

	.readout.source-id {
		color: var(--accent);
		font-weight: 500;
	}
</style>

<script lang="ts">
	import { Html, LayerCake, Svg, WebGL } from 'layercake';
	import LayerCakeAxes from '#lib/experiment/LayerCakeAxes.svelte';
	import WebglPoints from '#lib/experiment/WebglPoints.svelte';
	import HoverLayer from '#lib/experiment/HoverLayer.svelte';
	import type { PlotRow, PlotSpec } from '#lib/experiment/data.js';

	type Row = PlotRow & { memberIndex?: number; sourceId?: bigint };

	interface Props {
		rows: Row[];
		count: number;
		xDomain: [number, number];
		yDomain: [number, number];
		spec: PlotSpec;
		label: string;
		onDraw: (milliseconds: number) => void;
		plotName?: string;
		note?: string;
		highlightedIndex?: number | null;
		onHover?: (index: number | null) => void;
	}

	let {
		rows,
		count,
		xDomain,
		yDomain,
		spec,
		label,
		onDraw,
		plotName = 'colour–magnitude diagram',
		note = 'Hover for values.',
		highlightedIndex = null,
		onHover = undefined
	}: Props = $props();
	const padding = { top: 10, right: 15, bottom: 44, left: 52 };
</script>

<div>
	<div
		class="plot-shell"
		data-testid="plot-shell"
		data-x-domain={xDomain.join(',')}
		data-y-domain={yDomain.join(',')}
	>
		<div class="chart">
			<LayerCake
				x="x"
				y="y"
				data={rows}
				{padding}
				{xDomain}
				{yDomain}
				xPadding={[3, 3]}
				yPadding={[3, 3]}
			>
				<WebGL zIndex={1} label="{label} {plotName}" fallback="WebGL is unavailable.">
					<WebglPoints {onDraw} />
				</WebGL>
				<Svg zIndex={2} overflow="visible" titleText="{label} {plotName}">
					<LayerCakeAxes {spec} />
				</Svg>
				<Html zIndex={3}>
					<HoverLayer {spec} {rows} {highlightedIndex} {onHover} />
				</Html>
			</LayerCake>
		</div>
	</div>
	<p class="help">{count.toLocaleString('en-US')} points · {note}</p>
</div>

<style>
	.plot-shell {
		background: var(--page);
	}

	.chart {
		width: 100%;
		height: 360px;
	}

	.help {
		margin-top: 6px;
		font-size: 12px;
		color: var(--soft);
	}
</style>

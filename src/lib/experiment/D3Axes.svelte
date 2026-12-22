<script lang="ts">
	import { axisBottom, axisLeft } from 'd3-axis';
	import { select } from 'd3-selection';
	import type { ScaleContinuousNumeric } from 'd3-scale';

	interface Props {
		xScale: ScaleContinuousNumeric<number, number>;
		yScale: ScaleContinuousNumeric<number, number>;
		width: number;
		height: number;
		xLabel: string;
		yLabel: string;
		revision?: number;
	}

	let { xScale, yScale, width, height, xLabel, yLabel, revision = 0 }: Props = $props();

	function drawXAxis(node: SVGGElement) {
		// regl-scatterplot mutates its scales when the view changes.
		void revision;
		select(node).call(axisBottom(xScale).ticks(5).tickSize(-height));
	}

	function drawYAxis(node: SVGGElement) {
		void revision;
		select(node).call(axisLeft(yScale).ticks(5).tickSize(-width));
	}
</script>

<g class="experiment-axes">
	<g {@attach drawXAxis} transform="translate(0,{height})"></g>
	<g {@attach drawYAxis}></g>
	<text class="axis-label" x={width / 2} y={height + 38} text-anchor="middle">{xLabel}</text>
	<text class="axis-label" transform="translate(-42,{height / 2}) rotate(-90)" text-anchor="middle">
		{yLabel}
	</text>
</g>

<style>
	.experiment-axes :global(.domain) {
		stroke: var(--line);
	}

	.experiment-axes :global(.tick line) {
		stroke: color-mix(in srgb, var(--line) 65%, transparent);
		stroke-dasharray: 2 2;
	}

	.experiment-axes :global(.tick text) {
		fill: var(--soft);
		font-size: 11px;
		paint-order: stroke;
		stroke: var(--page);
		stroke-width: 3px;
		stroke-linejoin: round;
	}

	.axis-label {
		fill: var(--soft);
		font-size: 12px;
		paint-order: stroke;
		stroke: var(--page);
		stroke-width: 3px;
		stroke-linejoin: round;
	}
</style>

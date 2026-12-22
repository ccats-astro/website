<script lang="ts">
	import { getLayerCakeContext } from 'layercake';
	import type { ScaleContinuousNumeric } from 'd3-scale';
	import D3Axes from '#lib/experiment/D3Axes.svelte';
	import type { PlotSpec } from '#lib/experiment/data.js';

	interface Props {
		spec: PlotSpec;
	}

	let { spec }: Props = $props();
	const k = getLayerCakeContext();
	type Scale = ScaleContinuousNumeric<number, number>;
	const xScale = $derived(k.xScale as Scale);
	const yScale = $derived(k.yScale as Scale);
</script>

<D3Axes
	{xScale}
	{yScale}
	width={k.width}
	height={k.height}
	revision={k.width + k.height}
	xLabel={spec.xLabel}
	yLabel={spec.yLabel}
/>

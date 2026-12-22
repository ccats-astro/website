<script lang="ts">
	import { scaleLinear } from 'd3-scale';
	import type { ScaleContinuousNumeric } from 'd3-scale';
	import type createScatterplot from 'regl-scatterplot';
	import D3Axes from '#lib/experiment/D3Axes.svelte';
	import type { PlotData, PlotSpec } from '#lib/experiment/data.js';

	type BaseScatterplot = ReturnType<typeof createScatterplot>;
	type Subscription = ReturnType<BaseScatterplot['subscribe']>;
	// The package's subscription declarations collapse every event payload into
	// one union. These overloads describe the events used by this experiment.
	type Scatterplot = Omit<BaseScatterplot, 'subscribe' | 'unsubscribe'> & {
		subscribe(event: 'view' | 'deselect', handler: () => void): Subscription;
		subscribe(event: 'pointOver' | 'pointOut', handler: (index: number) => void): Subscription;
		subscribe(event: 'select', handler: (event: { points: number[] }) => void): Subscription;
		unsubscribe(subscription: Subscription): void;
	};
	type Scale = ScaleContinuousNumeric<number, number>;

	interface Props {
		data: PlotData;
		spec: PlotSpec;
		label: string;
		sourceIds?: BigUint64Array;
		onHover?: (index: number | null) => void;
		onDraw: (milliseconds: number) => void;
		onError: (message: string) => void;
	}

	let {
		data,
		spec,
		label,
		sourceIds = undefined,
		onHover = undefined,
		onDraw,
		onError
	}: Props = $props();

	let width = $state(600);
	let height = $state(360);
	let revision = $state(0);
	let xScale = $state<Scale>();
	let yScale = $state<Scale>();
	let hovered = $state<number | null>(null);

	const hoverText = $derived.by(() => {
		if (hovered === null) return 'Hover a point for its values.';
		const sourceId = sourceIds?.[data.indices[hovered]];
		if (sourceId !== undefined) return `source_id: ${sourceId.toString()}`;
		return `${spec.xLabel}: ${data.x[hovered].toFixed(3)} · ${spec.yLabel}: ${data.y[hovered].toFixed(3)}`;
	});
	const helpText = 'Pan and zoom are disabled.';

	function initialize(element: HTMLDivElement) {
		const canvas = element.querySelector('canvas');
		const container = element.querySelector<HTMLDivElement>('.plot-area');
		const plotData = data;
		let disposed = false;
		let plot: Scatterplot | undefined;
		let observer: ResizeObserver | undefined;
		let themeObserver: MutationObserver | undefined;
		let subscriptions: Subscription[] = [];

		async function start() {
			const { default: create } = await import('regl-scatterplot');
			if (disposed || !canvas || !container) return;
			width = container.clientWidth;
			height = container.clientHeight;
			xScale = scaleLinear().domain(plotData.xDomain).nice();
			yScale = scaleLinear().domain(plotData.yDomain).nice();
			revision += 1;

			const dark = document.documentElement.classList.contains('dark');
			plot = create({
				canvas,
				width,
				height,
				xScale,
				yScale,
				pointSize: 2,
				pointColor: dark ? '#d98c8c' : '#800000',
				opacity: 0.28,
				backgroundColor: dark ? '#0a0a0a' : '#ffffff',
				showReticle: false,
				aspectRatio: width / height,
				cameraIsFixed: true,
				// No key is mapped to lasso selection.
				keyMap: { alt: 'rotate', cmd: 'merge', ctrl: 'merge', meta: 'merge', shift: 'rotate' }
			});
			if (!plot.isSupported) {
				onError('This browser does not support the WebGL features required by regl-scatterplot.');
				return;
			}

			subscriptions = [
				plot.subscribe('view', () => (revision += 1)),
				plot.subscribe('pointOver', (index) => {
					hovered = index;
					onHover?.(plotData.indices[index] ?? null);
				}),
				plot.subscribe('pointOut', () => {
					hovered = null;
					onHover?.(null);
				})
			];
			themeObserver = new MutationObserver(() => {
				if (disposed || !plot) return;
				const dark = document.documentElement.classList.contains('dark');
				void plot
					.set({
						backgroundColor: dark ? '#0a0a0a' : '#ffffff',
						pointColor: dark ? '#d98c8c' : '#800000'
					})
					.then(() => {
						if (!disposed) plot?.refresh();
					});
			});
			themeObserver.observe(document.documentElement, {
				attributes: true,
				attributeFilter: ['class']
			});

			const started = performance.now();
			const normalizeX = scaleLinear().domain(xScale.domain()).range([-1, 1]);
			const normalizeY = scaleLinear().domain(yScale.domain()).range([-1, 1]);
			await plot.draw({
				x: plotData.x.map((value) => normalizeX(value)),
				y: plotData.y.map((value) => normalizeY(value))
			});
			const gl = plot.get('canvas').getContext('webgl2') ?? plot.get('canvas').getContext('webgl');
			gl?.finish();
			if (!disposed) onDraw(performance.now() - started);

			observer = new ResizeObserver(() => {
				if (disposed || !canvas || !container || !plot) return;
				width = container.clientWidth;
				height = container.clientHeight;
				void plot.set({ width, height, aspectRatio: width / height }).then(() => {
					if (!disposed) {
						plot?.refresh();
						revision += 1;
					}
				});
			});
			observer.observe(container);
		}

		start().catch((error: unknown) => {
			if (!disposed) onError(error instanceof Error ? error.message : String(error));
		});

		return () => {
			disposed = true;
			observer?.disconnect();
			themeObserver?.disconnect();
			if (plot) {
				for (const subscription of subscriptions) plot.unsubscribe(subscription);
				plot.destroy();
			}
		};
	}
</script>

<div {@attach initialize}>
	<div
		class="plot-shell"
		data-x-domain={data.xDomain.join(',')}
		data-y-domain={data.yDomain.join(',')}
	>
		<div class="plot-area">
			<canvas aria-label="{label} colour–magnitude diagram, {data.count} points">
				Interactive colour–magnitude diagram for {label}.
			</canvas>
			{#if xScale && yScale}
				<svg class="axes" viewBox="0 0 {width} {height}" {width} {height} aria-hidden="true">
					<D3Axes
						{xScale}
						{yScale}
						{width}
						{height}
						{revision}
						xLabel={spec.xLabel}
						yLabel={spec.yLabel}
					/>
				</svg>
			{/if}
		</div>
	</div>
	<p class="readout">{hoverText}</p>
	<p class="help">{helpText}</p>
</div>

<style>
	.plot-shell {
		padding: 8px 8px 44px 52px;
		background: var(--page);
	}

	.plot-area {
		position: relative;
		height: 360px;
	}

	canvas {
		display: block;
		width: 100%;
		height: 100%;
	}

	.axes {
		position: absolute;
		inset: 0;
		overflow: visible;
		pointer-events: none;
	}

	.readout,
	.help {
		margin-top: 6px;
		font-size: 12px;
		color: var(--soft);
	}
</style>

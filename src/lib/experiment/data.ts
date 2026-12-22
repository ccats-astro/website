export interface ExperimentCluster {
	id: string;
	label: string;
	n: number;
	file: string;
}

export interface ExperimentManifest {
	format: string;
	littleEndian: boolean;
	columns: string[];
	stride: number;
	clusters: ExperimentCluster[];
}

export interface MemberData {
	cluster: ExperimentCluster;
	manifest: ExperimentManifest;
	values: Float32Array;
	loadMs: number;
}

export interface PlotSpec {
	x: string;
	y: string;
	xLabel: string;
	yLabel: string;
	reverseY?: boolean;
	/** Use the special CMD colour domain: mean colour and the bright-star colour range. */
	colourDomain?: 'mean-bright-range';
}

export interface PlotData {
	x: Float32Array;
	y: Float32Array;
	/** Original member-row indices for the finite pairs, used for linked hover and source IDs. */
	indices: Uint32Array;
	xDomain: [number, number];
	yDomain: [number, number];
	count: number;
}

export interface PlotRow {
	x: number;
	y: number;
}

/** The one plot compared by this experiment: a colour–magnitude diagram. */
export const COLOR_MAGNITUDE: PlotSpec = {
	x: 'bp_rp',
	y: 'phot_g_mean_mag',
	xLabel: 'BP − RP (mag)',
	yLabel: 'G (mag)',
	reverseY: true,
	colourDomain: 'mean-bright-range'
};

function paddedDomain(minimum: number, maximum: number): [number, number] {
	if (minimum === maximum) return [minimum - 0.5, maximum + 0.5];
	const padding = (maximum - minimum) * 0.03;
	return [minimum - padding, maximum + padding];
}

/** The full finite domain, with a small amount of padding around the data. */
function domain(values: Float32Array): [number, number] {
	let minimum = Number.POSITIVE_INFINITY;
	let maximum = Number.NEGATIVE_INFINITY;
	for (const value of values) {
		minimum = Math.min(minimum, value);
		maximum = Math.max(maximum, value);
	}
	return paddedDomain(minimum, maximum);
}

/**
 * The CMD colour domain: centered on the mean colour of all finite points, with
 * a width given by the colour range of stars brighter than G=18 and a minimum
 * width of 2 mag. If there are no such stars, the minimum width is used.
 */
function cmdColourDomain(x: Float32Array, y: Float32Array): [number, number] {
	let sum = 0;
	for (const value of x) sum += value;
	const mean = sum / x.length;
	let brightMinimum = Number.POSITIVE_INFINITY;
	let brightMaximum = Number.NEGATIVE_INFINITY;
	for (let index = 0; index < x.length; index += 1) {
		if (y[index] >= 18) continue;
		brightMinimum = Math.min(brightMinimum, x[index]);
		brightMaximum = Math.max(brightMaximum, x[index]);
	}
	const brightRange = brightMaximum - brightMinimum;
	const width = Number.isFinite(brightRange) ? Math.max(2, brightRange) : 2;
	return [mean - width / 2, mean + width / 2];
}

/** Extracts finite x/y pairs and their configured domains. */
export function extractPlot(data: MemberData, spec: PlotSpec): PlotData {
	const xIndex = data.manifest.columns.indexOf(spec.x);
	const yIndex = data.manifest.columns.indexOf(spec.y);
	if (xIndex < 0 || yIndex < 0) throw new Error('The experiment data lacks a requested column.');

	const count = data.values.length / data.manifest.stride;
	const x = new Float32Array(count);
	const y = new Float32Array(count);
	const indices = new Uint32Array(count);
	let used = 0;

	for (let index = 0; index < count; index += 1) {
		const offset = index * data.manifest.stride;
		const xValue = data.values[offset + xIndex];
		const yValue = data.values[offset + yIndex];
		if (!Number.isFinite(xValue) || !Number.isFinite(yValue)) continue;
		x[used] = xValue;
		y[used] = yValue;
		indices[used] = index;
		used += 1;
	}

	if (used === 0) throw new Error('The selected plot has no finite points.');
	const xValues = x.subarray(0, used);
	const yValues = y.subarray(0, used);
	const memberIndices = indices.subarray(0, used);
	const xDomain =
		spec.colourDomain === 'mean-bright-range' ? cmdColourDomain(xValues, yValues) : domain(xValues);
	const yDomain = domain(yValues);
	return {
		x: xValues,
		y: yValues,
		indices: memberIndices,
		xDomain,
		yDomain: spec.reverseY ? [yDomain[1], yDomain[0]] : yDomain,
		count: used
	};
}

/** LayerCake expects an array of row objects; regl-scatterplot accepts typed arrays. */
export function plotRows(data: PlotData): PlotRow[] {
	return Array.from({ length: data.count }, (_, index) => ({
		x: data.x[index],
		y: data.y[index]
	}));
}

import {
	COLOR_MAGNITUDE,
	type ExperimentManifest,
	type MemberData,
	type PlotData,
	type PlotRow,
	type PlotSpec
} from './data.ts';

export interface PanelManifest extends ExperimentManifest {
	idBytes: number;
}

export interface PanelMemberData extends MemberData {
	manifest: PanelManifest;
	sourceIds: BigUint64Array;
}

export interface PanelRow extends PlotRow {
	memberIndex: number;
	sourceId: bigint;
}

export interface PanelDefinition {
	id: string;
	label: string;
	spec: PlotSpec;
}

export const PANEL_SPECS: PanelDefinition[] = [
	{
		id: 'sky',
		label: 'l vs. b',
		spec: {
			x: 'l',
			y: 'b',
			xLabel: 'l (°)',
			yLabel: 'b (°)'
		}
	},
	{
		id: 'proper-motion',
		label: 'Proper motions',
		spec: {
			x: 'pmra',
			y: 'pmdec',
			xLabel: 'pmra (mas/yr)',
			yLabel: 'pmdec (mas/yr)'
		}
	},
	{
		id: 'parallax',
		label: 'l vs. parallax',
		spec: {
			x: 'l',
			y: 'parallax',
			xLabel: 'l (°)',
			yLabel: 'Parallax (mas)'
		}
	},
	{
		id: 'colour-magnitude',
		label: 'Colour–magnitude diagram',
		spec: COLOR_MAGNITUDE
	}
];

/** Rows retain the original member index so hover can be linked across panels. */
export function panelRows(data: PlotData, sourceIds: BigUint64Array): PanelRow[] {
	return Array.from({ length: data.count }, (_, index) => {
		const memberIndex = data.indices[index];
		return {
			x: data.x[index],
			y: data.y[index],
			memberIndex,
			sourceId: sourceIds[memberIndex]
		};
	});
}

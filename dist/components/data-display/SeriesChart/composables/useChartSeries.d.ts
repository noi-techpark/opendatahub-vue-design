import { ChartProps } from '../model/props';
import { GapPolicy } from '../model/gaps';
import { SeriesStyle } from '../model/seriesStyle';
import { ChartSeries, NumberPoint, NumberSeries, StringSeries } from '../model/types';
export interface Entry<S extends ChartSeries = ChartSeries> {
    series: S;
    style: SeriesStyle;
    policy: GapPolicy;
}
/**
 * The series of a chart cleaned, styled and sorted into what is drawn: lines
 * per unit and bands for text. Work on the points arrays is cached by their
 * identity, so a new series list around the same arrays costs nothing.
 */
export declare const useChartSeries: (props: ChartProps) => {
    state: import('vue').ComputedRef<import('../model/labels').ChartState>;
    groups: import('vue').ComputedRef<import('../model/scales').UnitGroups>;
    drawnEntries: import('vue').ComputedRef<Entry<ChartSeries>[]>;
    lineEntries: import('vue').ComputedRef<Entry<NumberSeries>[]>;
    bandEntries: import('vue').ComputedRef<Entry<StringSeries>[]>;
    drawKey: import('vue').ComputedRef<string>;
    clipped: (e: Entry<NumberSeries>) => NumberPoint[];
    segmentsOf: (e: Entry<StringSeries>) => import('../model/bands').BandSegment[];
    inRange: (t: number | undefined) => t is number;
};
export type ChartSeriesModel = ReturnType<typeof useChartSeries>;

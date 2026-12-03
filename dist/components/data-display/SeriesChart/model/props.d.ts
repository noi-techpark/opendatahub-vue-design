import { ChartGaps, ChartRange, ChartSeries } from './types';
/** What a chart is given; the composables of the chart read it. */
export interface ChartProps {
    series: readonly ChartSeries[];
    range: ChartRange;
    now?: number;
    loading?: boolean;
    error?: string;
    valueRow?: boolean;
    gaps: ChartGaps;
    dots?: boolean;
    fill?: boolean;
}

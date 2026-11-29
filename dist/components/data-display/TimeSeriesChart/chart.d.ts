import { Chart, ChartConfiguration, ChartOptions, InteractionModeFunction, TooltipModel } from 'chart.js';
import { TimeSeries } from './TimeSeriesChart.vue';
import { ChartTheme } from './theme';
export type AxisPosition = 'default' | 'all-left' | 'all-right';
export type AxisId = 'y' | 'y1';
export interface Sample {
    x: number;
    y: number | null;
}
export interface PreparedSeries {
    id: string;
    label: string;
    unit?: string;
    colour: string;
    axisId: AxisId;
    samples: Sample[];
    hidden: boolean;
}
declare module 'chart.js' {
    interface InteractionModeMap {
        nearestPerSeries: InteractionModeFunction;
    }
}
export declare const nearestPerSeries: InteractionModeFunction;
/** Registers only the pieces a line chart needs; called when a chart mounts, never at import time. */
export declare function ensureRegistered(): void;
/** Loads the optional zoom plugin on first use, so apps that never zoom do not need it installed. */
export declare function ensureZoomRegistered(): Promise<void>;
export declare function axisFor(series: TimeSeries, index: number, position: AxisPosition): AxisId;
export declare function prepareSeries(series: TimeSeries[], position: AxisPosition, colours: string[], hidden: ReadonlySet<string>): PreparedSeries[];
export interface OptionsInput {
    series: PreparedSeries[];
    theme: ChartTheme;
    locale?: string;
    wide: boolean;
    animate: boolean;
    beginAtZero: boolean;
    zoomable: boolean;
    onTooltip: (context: {
        chart: Chart;
        tooltip: TooltipModel<'line'>;
    }) => void;
    /** `changed` is false when a gesture ended on the original window, e.g. a drag that panned nowhere. */
    onZoom: (range: {
        start: number;
        end: number;
    }, changed: boolean) => void;
}
export declare function buildOptions(input: OptionsInput): ChartOptions<'line'>;
export declare function buildConfig(input: OptionsInput): ChartConfiguration<'line', Sample[]>;

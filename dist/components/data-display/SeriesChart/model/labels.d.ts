import { Translate } from './text';
import { ChartRange, ChartSeries, NumberPoint, StringPoint } from './types';
export declare const formatNumber: (value: number, locale: string | undefined, maximumFractionDigits?: number) => string;
export declare const formatValue: (value: number, unit: string, locale: string | undefined) => string;
export declare const formatTick: (value: number, step: number, locale: string | undefined) => string;
export interface LegendText {
    label: string;
    detail?: string;
    unit?: string;
    name: string;
    title: string;
}
export declare const unitText: (series: ChartSeries) => string | undefined;
export interface LegendValues {
    latest: string;
    range?: string;
}
/** The figures a legend entry shows; `–` for a series without a value in the range. */
export declare const legendValues: (series: ChartSeries, range: ChartRange, locale: string | undefined, t: Translate) => LegendValues;
export type ChartState = 'error' | 'no-series' | 'loading' | 'empty' | 'ready';
export declare const chartState: (options: {
    series: readonly ChartSeries[];
    range: ChartRange;
    loading: boolean;
    error?: string;
}) => ChartState;
export interface NumberSummary {
    kind: 'number';
    count: number;
    min: number;
    max: number;
    latest: NumberPoint;
}
export interface StringSummary {
    kind: 'string';
    count: number;
    values: string[];
    latest: StringPoint;
}
export type SeriesSummary = NumberSummary | StringSummary;
export declare const summarizeNumbers: (points: readonly NumberPoint[], range: ChartRange) => NumberSummary | undefined;
export declare const summarize: (series: ChartSeries, range: ChartRange) => SeriesSummary | undefined;

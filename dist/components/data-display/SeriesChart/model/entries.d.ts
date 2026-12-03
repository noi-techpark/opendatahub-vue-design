import { LegendText, LegendValues } from './labels';
import { SeriesStyle } from './seriesStyle';
export interface LegendEntry {
    key: string;
    kind: 'number' | 'string';
    style: SeriesStyle;
    text: LegendText;
    values?: LegendValues;
}
export interface SummaryRow {
    key: string;
    label: string;
    count: string;
    range: string;
    latest: string;
}
export declare const LEGEND_WIDE_FROM = 640;
export declare const LEGEND_WIDE_HYSTERESIS = 24;
export declare const legendIsWide: (width: number, wasWide: boolean) => boolean;
export declare const LEGEND_LONG_FROM = 9;
export declare const READ_AT_MOST = 8;
/**
 * The series a reading names when there are too many for one: those whose
 * marks at the cursor lie nearest the pointer's height, else the first ones.
 * Series without a mark, a text band or a line without a value there, come
 * last.
 */
export declare const nearestEntries: (entries: readonly LegendEntry[], marks: readonly {
    key: string;
    y: number;
}[], pointerY: number | undefined, max?: number) => LegendEntry[];

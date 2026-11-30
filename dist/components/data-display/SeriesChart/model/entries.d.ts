import { LegendText } from './labels';
import { SeriesStyle } from './seriesStyle';
export interface LegendEntry {
    key: string;
    kind: 'number' | 'string';
    style: SeriesStyle;
    text: LegendText;
}
export interface SummaryRow {
    key: string;
    label: string;
    count: string;
    range: string;
    latest: string;
}

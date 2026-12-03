import { Ref } from 'vue';
import { LegendEntry } from '../model/entries';
import { SeriesNames } from '../model/names';
import { ChartLayout } from './useChartLayout';
import { ChartSeriesModel } from './useChartSeries';
import { ChartText } from '../model/text';
export declare const VALUE_TEXT_MAX_SERIES = 3;
/**
 * What the cursor reads: the legend, the value of each series at the cursor,
 * the marks it puts on the lines and the sentences that say it to a screen
 * reader.
 */
export declare const useChartReadout: (series: ChartSeriesModel, layout: ChartLayout, text: Ref<ChartText>, names: Ref<SeriesNames>) => {
    cursor: import('./useChartCursor').ChartCursor;
    cursorX: import('vue').ComputedRef<number | null>;
    cursorTime: import('vue').ComputedRef<string | undefined>;
    cursorMarks: import('vue').ComputedRef<{
        key: string;
        style: import('../model/seriesStyle').SeriesStyle;
        x: number;
        y: number;
    }[]>;
    legendEntries: import('vue').ComputedRef<LegendEntry[]>;
    readings: import('vue').ComputedRef<Record<string, string>>;
    fullReading: (time: string) => string;
    valueText: import('vue').ComputedRef<string>;
};
export type ChartReadout = ReturnType<typeof useChartReadout>;

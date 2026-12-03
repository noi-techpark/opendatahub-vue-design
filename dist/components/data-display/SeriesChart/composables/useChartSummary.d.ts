import { Ref } from 'vue';
import { ChartProps } from '../model/props';
import { SummaryRow } from '../model/entries';
import { SeriesNames } from '../model/names';
import { ChartLayout } from './useChartLayout';
import { ChartSeriesModel } from './useChartSeries';
import { ChartText } from '../model/text';
/** The words around the plot: counts, hidden units and the table of figures. */
export declare const useChartSummary: (props: ChartProps, series: ChartSeriesModel, layout: ChartLayout, text: Ref<ChartText>, names: Ref<SeriesNames>) => {
    hiddenNames: import('vue').ComputedRef<string>;
    countText: import('vue').ComputedRef<string>;
    summaryCaption: import('vue').ComputedRef<string>;
    summaryRows: import('vue').ComputedRef<SummaryRow[]>;
};

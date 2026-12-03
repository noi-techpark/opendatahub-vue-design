import { LegendText } from './labels';
import { SeriesChartLabels, Translate } from './text';
import { ChartSeries } from './types';
/** The parts of a series' name that every series of a chart has with the same text, for a title the page writes once. */
export interface SharedNames {
    /** The data type; a forecast series reads with its `legendForecast` wording. */
    label?: string;
    detail?: string;
    code?: string;
    provider?: string;
}
export interface SeriesNames {
    shared: SharedNames;
    /** The legend text of each series by key. */
    texts: Map<string, LegendText>;
}
/**
 * What each legend entry says. An entry keeps its label and detail, or with
 * `distinct` only those parts the series do not all share; when two entries
 * would then read the same, `code` and then `provider` are added to every
 * entry, so no two read alike. The name used by readings and the table keeps
 * label and detail whole and takes the same additions.
 */
export declare const seriesNames: (series: readonly ChartSeries[], t: Translate, options: {
    distinct: boolean;
}) => SeriesNames;
/**
 * The parts of the name (`label`, `detail`, `code`, `provider`) that every one
 * of `series` has with the same text, each present only then, for a page that
 * writes them once, as a title; none for fewer than two series. A forecast's
 * `label` is worded as the chart words it, so pass the same `labels`.
 * `distinctLegend` leaves the shared `label` and `detail` out of the legend;
 * `code` and `provider` are only ever shown to tell entries apart.
 */
export declare const sharedNames: (series: readonly ChartSeries[], labels?: Partial<SeriesChartLabels>) => SharedNames;

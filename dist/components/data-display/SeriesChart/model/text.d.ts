/** Every string the chart writes itself. `{name}` marks a value the chart fills in. Pass translations. */
export interface SeriesChartLabels {
    /** Told to a screen reader and shown under the legend while no moment is read. */
    hint: string;
    /** Accessible name of the plot, which is a slider over time. */
    cursorLabel: string;
    /** The reading of a moment: `{time}` and `{readings}`. */
    cursorValue: string;
    /** One series' value in a reading: `{name}` and `{value}`. */
    reading: string;
    /** Between the readings of two series. */
    separator: string;
    /** Shown while the first values load, unless the `loading` slot replaces it. */
    loading: string;
    /** Shown when the chart has no series, unless the `no-series` slot replaces it. */
    noSeries: string;
    /** Shown when no series has a value in the range, unless the `empty` slot replaces it. */
    noValues: string;
    /** Legend name of a forecast series: `{label}`. */
    legendForecast: string;
    /** Legend name of a series with a detail: `{label}` and `{detail}`. */
    legendDetail: string;
    /** The lowest and highest value of a series in its legend entry: `{min}` and `{max}`, each with its unit. Optional: a label left out keeps its English default, so a label added to the chart never breaks a page that lists them all. */
    legendRange?: string;
    /** Title of a legend entry that has a unit: `{name}` and `{unit}`. */
    legendUnit: string;
    /** Caption of the line that marks the present. */
    now: string;
    /** Count of values when the count is one: `{count}`. */
    valueOne: string;
    /** Count of values otherwise: `{count}`. */
    valueOther: string;
    /** Count of values when the count is one and the line is drawn decimated: `{count}`. */
    valueDecimatedOne: string;
    /** Count of values otherwise, when the line is drawn decimated: `{count}`. */
    valueDecimatedOther: string;
    /** Names the series of a third unit, which is not drawn: `{series}`. */
    hiddenUnits: string;
    /** Title of a state span of a text series: `{value}`, `{from}` and `{to}`. */
    bandSpan: string;
    /** Caption of the table for screen readers: `{from}` and `{to}`. */
    tableCaption: string;
    /** Header of the series column of that table. */
    tableSeries: string;
    /** Header of its count column. */
    tableCount: string;
    /** Header of its range column. */
    tableRange: string;
    /** Header of its latest-value column. */
    tableLatest: string;
    /** Range of a number series: `{min}` and `{max}`. */
    tableBetween: string;
    /** Latest value: `{value}` and `{time}`. */
    tableLatestAt: string;
    /** A tooltip line's value after the series name and its detail: `{detail}` and `{value}`. */
    tooltipWithDetail: string;
    /** A tooltip line's value after the series name: `{value}`. */
    tooltipValue: string;
    /** The last line of a tooltip that reads only the series nearest the pointer: `{count}` others. */
    tooltipMore: string;
    /** A value the line holds from an earlier time, with `gaps: 'hold'`: `{value}` and the `{time}` it was measured. */
    heldValue: string;
    /** Accessible name of the legend, whose entries hide and show their series. */
    legendLabel: string;
    /** Label of the box that finds series in a long legend. */
    legendFilter: string;
    /** Said when the legend's box finds no series. */
    legendNone: string;
    /** Under a legend with hidden series: `{shown}` and `{count}`. */
    legendShown: string;
    /** Shows every hidden series again. */
    legendShowAll: string;
}
export declare const defaultSeriesChartLabels: Required<SeriesChartLabels>;
type ChartLabels = Required<SeriesChartLabels>;
type PluralKey = 'valueOne' | 'valueOther' | 'valueDecimatedOne' | 'valueDecimatedOther';
/** Keys of the labels that are one string each; the counts pick between two by the locale's plural rule. */
export type LabelKey = Exclude<keyof ChartLabels, PluralKey>;
export type Named = Record<string, string>;
export type Translate = (key: LabelKey, named?: Named) => string;
export declare const fill: (template: string, named?: Named) => string;
export interface ChartText {
    t: Translate;
    /** A label as written, placeholders unfilled. */
    raw: (key: keyof ChartLabels) => string;
    /** The count of values, said as the line is drawn: whole or decimated. */
    count: (count: number, decimated: boolean) => string;
    locale: string | undefined;
    /** A moment as the chart writes it: date and time, in the browser's zone. */
    dateTime: (ms: number) => string;
    /** The moment `ms` as read at the moment `at`: only its time when both fall on one day, else as `dateTime`. */
    since: (ms: number, at: number) => string;
}
export declare const createChartText: (options: {
    labels: Partial<SeriesChartLabels>;
    locale: string | undefined;
    formatDateTime?: (ms: number) => string;
}) => ChartText;
export {};

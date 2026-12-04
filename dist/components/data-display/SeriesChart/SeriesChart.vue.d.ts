import { SeriesChartLabels } from './model/text';
import { ChartGaps, ChartRange, ChartSeries } from './model/types';
type __VLS_Props = {
    /** What to draw: number series as lines against the axis of their unit (at most two units), text series as lanes of coloured state spans. A series keeps the colour and marker of its `styleIndex`, or of its position in the list. */
    series: readonly ChartSeries[];
    /** The window of time shown, both ends in milliseconds since the epoch. Values outside it are not drawn; a line is cut at its edges. */
    range: ChartRange;
    /** The present, in milliseconds since the epoch: a dashed line there and a shade over what follows, for forecasts. Nothing is drawn unless it falls inside the range and before its end. */
    now?: number;
    /** Marks the chart busy. While no series has a value in the range the `loading` slot shows; once values are drawn they stay, dimmed, until the new ones arrive. */
    loading?: boolean;
    /** Replaces the chart with this already-worded message, or with the `error` slot. */
    error?: string;
    /** How a line crosses the time between two values: `break` leaves it open past the series' gap threshold, `hold` keeps each value until the next as a step line, `connect` draws a straight segment however long the pause. `hold` and `connect` dot the values on the line while they are few enough for its width and it is not decimated, and state lanes follow the same rule: with `break` a state lasts at most until the gap threshold, otherwise until the next state. */
    gaps?: ChartGaps;
    /** Dots the values on every line, or on none, in place of the rule of `gaps`: only `hold` and `connect` dot them. A line drawn decimated or with the values less than 6 px apart on average is not dotted either way. */
    dots?: boolean;
    /** Makes the chart as tall as its container instead of 200 px of plot, so a tile or panel of a set height is filled and nothing inside scrolls. The container needs a definite height: in one of automatic height the plot is the 96 px minimum. The plot never gets shorter than 96 px, and a container below what that needs overflows. The legend and the line of values take their room first, and the line of values keeps room for two lines so a reading rarely moves the plot; one that wraps further, or the first touch on a screen that hovers, does. */
    fill?: boolean;
    /** Leaves out of the legend the parts of the name every series shares, the data type and the station, for a page that writes them once as a title (`sharedNames` reads them). Each entry keeps what differs. Left off, each entry names its series whole; either way, when two entries would still read the same, `code` and then `provider` are added to all of them. */
    distinctLegend?: boolean;
    /** Shows the latest value of each series in its legend entry, and from 640 px of chart width the lowest and highest value of the range as well. The width is the chart's own, not the screen's. */
    legendValues?: boolean;
    /** Shows the line that counts the values under the plot. The count stays in the table for screen readers. */
    showCount?: boolean;
    /** Keeps the line of values under the legend on a desktop too, where the tooltip reads them as well; it is always there on a narrow screen and after a touch. */
    valueRow?: boolean;
    /** Strings the chart writes itself; any key left out keeps its English default. Pass translations. */
    labels?: Partial<SeriesChartLabels>;
    /** BCP 47 locale of numbers, dates and tick labels; the browser's when unset. */
    locale?: string;
    /** Writes a moment in the readings, the table and the state spans, in place of the locale's short date and time; for a page that writes every date in one fixed form. */
    formatDateTime?: (ms: number) => string;
};
type __VLS_Slots = {
    /** Replaces the status line shown while the first values load. */
    loading?: () => unknown;
    /** Replaces the message shown when no series has a value in the range. */
    empty?: () => unknown;
    /** Replaces the message shown when the chart has no series at all. */
    'no-series'?: () => unknown;
    /** Replaces the message shown for `error`; receives it as `message`. */
    error?: (props: {
        message: string;
    }) => unknown;
};
type __VLS_ModelProps = {
    /** Keys of the series hidden from the plot, which the legend hides and shows again; the chart keeps them itself when this is not bound. A key of no series in `series` hides nothing. */
    'hidden'?: string[];
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_base: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:hidden": (value: string[]) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:hidden"?: ((value: string[]) => any) | undefined;
}>, {
    fill: boolean;
    loading: boolean;
    error: string;
    now: number;
    labels: Partial<SeriesChartLabels>;
    locale: string;
    gaps: ChartGaps;
    dots: boolean;
    distinctLegend: boolean;
    legendValues: boolean;
    showCount: boolean;
    valueRow: boolean;
    formatDateTime: (ms: number) => string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

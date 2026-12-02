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
    loading: boolean;
    error: string;
    labels: Partial<SeriesChartLabels>;
    locale: string;
    now: number;
    gaps: ChartGaps;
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

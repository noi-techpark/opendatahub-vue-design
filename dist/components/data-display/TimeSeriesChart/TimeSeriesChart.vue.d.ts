import { AxisPosition } from './chart';
export interface TimeSeriesPoint {
    /** When the value was taken: a `Date`, a timestamp in milliseconds, or anything `new Date()` parses, such as an ISO string. */
    x: Date | number | string;
    /** The measurement; `null` leaves a gap in the line instead of joining the neighbours. */
    y: number | null;
}
export interface TimeSeries {
    /** Stable identifier; keeps the series' hidden state and table column when the data is replaced. */
    id: string;
    /** Name in the legend, tooltip, table header and axis title; a user-facing string, pass a translation. */
    label: string;
    /** Unit appended to tooltip and table values and shown in the axis title, e.g. `°C`. */
    unit?: string;
    /** Any CSS colour, including `rgb(var(--color-chart-3))`; defaults to the next `--color-chart-*` token in series order. */
    colour?: string;
    /** Side of the plot the series is read against; used with `axisPosition="default"`, where unset series alternate left and right. */
    axis?: 'left' | 'right';
    /** Samples in any order; they are sorted by time. */
    points: TimeSeriesPoint[];
}
export type TimeSeriesAxisPosition = AxisPosition;
export interface TimeSeriesRange {
    /** Start of the visible window, a timestamp in milliseconds. */
    start: number;
    /** End of the visible window, a timestamp in milliseconds. */
    end: number;
}
type __VLS_Props = {
    /** One line per entry; every series shares the time axis. */
    series: TimeSeries[];
    /** Accessible name of the chart, not drawn; also the caption of the table alternative. */
    label: string;
    /** `default` puts each series on its own `axis` (alternating when unset), `all-left` and `all-right` put every series on one shared axis. */
    axisPosition?: TimeSeriesAxisPosition;
    /** Enables drag-to-pan, pinch and Ctrl+wheel zoom and Shift+drag zoom on the time axis, plus the reset button; needs `chartjs-plugin-zoom`. */
    zoomable?: boolean;
    /** Shows a spinner over the plot and marks it busy; the previous data stays visible underneath. */
    loading?: boolean;
    /** Forces the y axis to start at zero instead of fitting the data. */
    beginAtZero?: boolean;
    /** BCP 47 locale for dates and numbers; the browser's when unset. */
    locale?: string;
    /** Text read by screen readers in place of the generated English summary; pass a translation. */
    summary?: string;
    /** Hides the "Show as table" button for pages that offer their own table of the same data. */
    hideTableToggle?: boolean;
    /** Label of the control that switches from the chart to the table. */
    showTableLabel?: string;
    /** Label of the control that switches from the table back to the chart. */
    showChartLabel?: string;
    /** Label of the button that undoes zoom and pan. */
    resetZoomLabel?: string;
    /** How to zoom with a mouse, shown under a `zoomable` chart; the gestures are drag a range, Shift + drag, Ctrl + scroll. */
    zoomHint?: string;
    /** How to zoom on a touch screen, shown instead of `zoomHint` on coarse pointers. */
    zoomHintTouch?: string;
    /** Message announced and shown while `loading`. */
    loadingLabel?: string;
    /** Message shown when no series has a value. */
    emptyLabel?: string;
    /** Header of the date column in the table. */
    dateLabel?: string;
    /** Text of a table cell whose value is missing. */
    missingLabel?: string;
    /** Accessible name of the legend, whose entries show or hide a series. */
    legendLabel?: string;
};
type __VLS_Slots = {
    /** Replaces the message shown when no series has a value, e.g. to explain the filter that led here. */
    empty?: () => unknown;
};
declare function resetZoom(): void;
type __VLS_ModelProps = {
    /** Whether the chart or its table is shown; the table is the accessible equivalent of the canvas. */
    'view'?: 'chart' | 'table';
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_base: import('vue').DefineComponent<__VLS_PublicProps, {
    /** Restores the full time window, like the reset button. */
    resetZoom: typeof resetZoom;
}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    zoom: (range: TimeSeriesRange) => any;
    "reset-zoom": () => any;
    "update:view": (value: "table" | "chart") => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    onZoom?: ((range: TimeSeriesRange) => any) | undefined;
    "onReset-zoom"?: (() => any) | undefined;
    "onUpdate:view"?: ((value: "table" | "chart") => any) | undefined;
}>, {
    axisPosition: AxisPosition;
    showTableLabel: string;
    showChartLabel: string;
    resetZoomLabel: string;
    zoomHint: string;
    zoomHintTouch: string;
    loadingLabel: string;
    emptyLabel: string;
    dateLabel: string;
    missingLabel: string;
    legendLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

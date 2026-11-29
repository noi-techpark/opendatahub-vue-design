type __VLS_Props = {
    /** Interval between two updates, one bar each, in the same unit as `threshold`. */
    values: number[];
    /** Limit line drawn across the chart; bars above it turn to the danger colour. */
    threshold: number;
    /** Accessible summary of what the chart shows. */
    label: string;
    /** Caption under the left edge, typically the oldest sample's time. */
    startLabel?: string;
    /** Caption under the right edge, typically the latest sample's time. */
    endLabel?: string;
    /** Caption under the middle that names the threshold line, e.g. "limit 60 s". */
    thresholdLabel?: string;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    startLabel: string;
    endLabel: string;
    thresholdLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

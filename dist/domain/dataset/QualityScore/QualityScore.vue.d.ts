export type QualityTone = 'default' | 'success' | 'warning' | 'danger' | 'muted';
export type QualityState = 'met' | 'missed';
export interface QualityFigure {
    /** Pre-formatted measurement shown large, e.g. `98.6%`. */
    value: string;
    /** Caption of the value; also the key, so keep it unique among the figures. */
    label: string;
    /** Colours the value; the text always carries the meaning too. Defaults to `default`. */
    tone?: QualityTone;
}
type __VLS_Props = {
    /** Figures in display order, each a value with its caption. */
    figures: QualityFigure[];
    /** `tiles` boxes every figure; `inline` sets bare numbers in a row, for validator notice counts. */
    variant?: 'tiles' | 'inline';
    /**
     * Outcome of the distribution's objective rule. Left undefined when no rule applies: nothing is
     * drawn then, never a "not assessed" placeholder.
     */
    state?: QualityState;
    /** Text of the badge when `state` is `met`; pass a translation. */
    metLabel?: string;
    /** Text of the badge when `state` is `missed`; pass a translation. */
    missedLabel?: string;
    /** Screen-reader name of the status block, which has no visible heading; pass a translation. */
    stateLabel?: string;
    /** Line under the state badge, such as "checked 1 min ago". */
    stateNote?: string;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    variant: "inline" | "tiles";
    metLabel: string;
    missedLabel: string;
    stateLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

export type StatusTone = 'success' | 'warning' | 'danger' | 'muted' | 'none';
type __VLS_Props = {
    /** Colour and shape of the dot; `none` draws a dash with no label, for a status that does not apply. */
    tone?: StatusTone;
    /** Bolds and colours the label, for a status that is the whole point of the row. */
    strong?: boolean;
    /** Spoken in place of the dash drawn for `none`. */
    noneLabel?: string;
};
type __VLS_Slots = {
    /** Status text next to the dot; not rendered for `tone="none"`. */
    default?: () => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    tone: StatusTone;
    noneLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

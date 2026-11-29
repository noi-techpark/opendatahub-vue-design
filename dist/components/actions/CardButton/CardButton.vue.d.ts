type __VLS_Props = {
    /** The card's name and the only button in it; its hit area covers the whole card. */
    title: string;
    /** Supporting text; read after the name through `aria-describedby`. */
    description?: string;
    /** Replaces the button's accessible name when the title alone is not enough, such as "Preview and add Map". */
    label?: string;
    /** Visible cue at the end of the card that the card does something, e.g. "Preview and add". */
    cue?: string;
    /** Dims the card and blocks it. */
    disabled?: boolean;
};
type __VLS_Slots = {
    /** Tags or other small facts beside the title. */
    meta?: () => unknown;
    /** Footer line of the card, such as a default size. */
    footer?: () => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    select: () => any;
}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{
    onSelect?: (() => any) | undefined;
}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

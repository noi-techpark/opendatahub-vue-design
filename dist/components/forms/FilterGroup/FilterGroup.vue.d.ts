type __VLS_Props = {
    /** Group heading rendered as an `h3`; it names the group for assistive tech. */
    title: string;
};
type __VLS_Slots = {
    /** Small note on the heading row, e.g. a "3 selected" count or a reset link. */
    aside?: () => unknown;
    /** The group's controls, typically a list of checkboxes or chips; the heading spacing is dropped when empty. */
    default?: () => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

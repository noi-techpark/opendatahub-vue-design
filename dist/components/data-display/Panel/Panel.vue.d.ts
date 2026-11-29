type __VLS_Props = {
    /** Heading drawn above the content; the panel has no heading when omitted. */
    title?: string;
    /** Level of the title element, chosen to fit the page outline rather than for size. */
    headingLevel?: 2 | 3 | 4;
};
type __VLS_Slots = {
    /** Body of the panel, drawn under the title. */
    default?: () => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    headingLevel: 2 | 3 | 4;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

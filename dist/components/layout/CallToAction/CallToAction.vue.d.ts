type __VLS_Props = {
    /** Headline of the prompt; keep it to one short sentence. */
    title: string;
    /** Supporting text under the headline, to explain the benefit or what happens next. */
    description?: string;
};
type __VLS_Slots = {
    /** Buttons or links, placed beside the text on large screens and below it on small ones; omitted when empty. */
    actions?: () => unknown;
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

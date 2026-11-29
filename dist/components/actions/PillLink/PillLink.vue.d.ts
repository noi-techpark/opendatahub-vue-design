type __VLS_Props = {
    /** Destination; internal paths are routed client-side when the app provides a link component. */
    href: string;
    /** Height and text size of the pill; `sm` suits dense tag rows. */
    size?: 'sm' | 'md';
};
type __VLS_Slots = {
    /** Pill text, kept to one line. */
    default?: () => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    size: "sm" | "md";
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

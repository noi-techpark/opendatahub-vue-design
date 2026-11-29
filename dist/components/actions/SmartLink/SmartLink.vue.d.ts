type __VLS_Props = {
    /** Destination; an internal path uses the app's link component, anything else a plain anchor. */
    href: string;
    /** Anchor target; a value other than `_self` forces a plain anchor, and `_blank` adds `rel="noopener noreferrer"` unless `rel` is passed. */
    target?: string;
};
type __VLS_Slots = {
    /** Anchor content; the element is the router link or a plain anchor depending on `href`. */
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

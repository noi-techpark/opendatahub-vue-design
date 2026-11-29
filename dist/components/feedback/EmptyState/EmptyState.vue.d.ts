type __VLS_Slots = {
    /** Illustration above the message, hidden from assistive technology; omitted when empty. */
    icon?: () => unknown;
    /** Message saying why there is nothing to show and what to do about it. */
    default?: () => unknown;
    /** Control below the message that resolves the empty state, such as a create button; omitted when empty. */
    action?: () => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<{}, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<{}> & Readonly<{}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, true, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

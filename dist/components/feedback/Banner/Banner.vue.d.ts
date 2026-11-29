type __VLS_Slots = {
    /** Replaces the default info icon; the icon is decorative and hidden from assistive technology. */
    icon?: () => unknown;
    /** Message; keep it to a sentence so the action can sit beside it. */
    default?: () => unknown;
    /** Control aligned to the end of the bar, wrapping below the text on narrow screens. */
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

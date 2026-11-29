type __VLS_Props = {
    /** Accessible name of the toolbar; pass a translation. */
    label: string;
};
type __VLS_Slots = {
    /** The buttons that act on the page, at the start of the bar. */
    default?: () => unknown;
    /** Buttons at the end of the bar, such as Cancel and Save; the primary one last. */
    actions?: () => unknown;
    /** A line under the buttons, such as what is being edited and whether it is saved; the row is omitted when empty. */
    status?: () => unknown;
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

type __VLS_Props = {
    /** Name of the field, read before its value. */
    label: string;
    /** The value as text, or the placeholder. */
    text: string;
    /** Shown before `text` in bold, such as the name of a preset. */
    emphasis?: string;
    /** Whether `text` is a placeholder. */
    empty: boolean;
    /** Accessible name of the dialog and the title of the sheet. */
    dialogLabel: string;
    /** Accessible name of the sheet's close button. */
    closeLabel: string;
    disabled?: boolean;
};
type __VLS_Slots = {
    /** The calendar and its fields. */
    default?: () => unknown;
    /** Apply and Cancel, pinned below the body; omitted when empty. */
    actions?: () => unknown;
};
type __VLS_ModelProps = {
    'open': boolean;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_base: import('vue').DefineComponent<__VLS_PublicProps, {
    focus: () => void | undefined;
}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:open": (value: boolean) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:open"?: ((value: boolean) => any) | undefined;
}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

type __VLS_Props = {
    /** Draws the error border and sets `aria-invalid`; pair it with a `FormField` error message. */
    invalid?: boolean;
    /** Accessible name of the reveal button while the password is hidden; pass a translation. */
    showLabel?: string;
    /** Accessible name of the reveal button while the password is visible; pass a translation. */
    hideLabel?: string;
};
type __VLS_ModelProps = {
    /** Password text; the reveal toggle changes only how it is displayed, not the value. */
    modelValue?: string;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_export: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:modelValue": (value: string) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:modelValue"?: ((value: string) => any) | undefined;
}>, {
    hideLabel: string;
    showLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

type __VLS_Props = {
    /** Omit it when a surrounding `FormField` or an `aria-label` names the field. */
    label?: string;
    /** Keeps the label for assistive tech only, for fields whose purpose is visible from context. */
    hideLabel?: boolean;
    /** Visible lines of text before the field scrolls; the user can still drag it taller. */
    rows?: number;
    /** Draws the error border and sets `aria-invalid`; pair it with a `FormField` error message. */
    invalid?: boolean;
    /** Sets the text in the monospace face, for code, JSON and identifiers. */
    mono?: boolean;
};
type __VLS_ModelProps = {
    /** Text content of the field; updates on every keystroke. */
    modelValue?: string;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_export: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:modelValue": (value: string) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:modelValue"?: ((value: string) => any) | undefined;
}>, {
    rows: number;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

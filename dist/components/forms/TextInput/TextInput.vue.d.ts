type __VLS_Props = {
    /** Omit it when a surrounding `FormField` or an `aria-label` names the input. */
    label?: string;
    /** Keeps the label for assistive tech only, for inputs whose purpose is visible from context. */
    hideLabel?: boolean;
    /** `lg` is the taller variant used in search bars and sign-in forms. */
    size?: 'md' | 'lg';
    /** Draws the error border and sets `aria-invalid`; pair it with a `FormField` error message. */
    invalid?: boolean;
};
type __VLS_Slots = {
    /** Decorative icon inside the left edge, sized to the input; hidden from assistive tech and it adds left padding. */
    leading?: () => unknown;
    /** Interactive control inside the right edge, such as a clear button; it adds right padding and, unlike `leading`, is reachable by keyboard and pointer; it follows the input in the tab order. */
    trailing?: () => unknown;
};
type __VLS_ModelProps = {
    /** Text content of the input; updates on every keystroke. */
    modelValue?: string;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_base: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:modelValue": (value: string) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:modelValue"?: ((value: string) => any) | undefined;
}>, {
    size: "md" | "lg";
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

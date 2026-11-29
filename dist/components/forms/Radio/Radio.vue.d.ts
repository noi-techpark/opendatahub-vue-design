type __VLS_Props = {
    /** Radios share a group through `name`; without it arrow-key navigation would not work. */
    name: string;
    /** Value written to the model when this radio is picked; unique within the group. */
    value: string;
    /** Plain-text label; use the default slot instead for rich content such as links. */
    label?: string;
    /** Helper text under the label, linked to the input through `aria-describedby`. */
    description?: string;
    /** Dims the row and makes it unselectable. */
    disabled?: boolean;
};
type __VLS_Slots = {
    /** Rich label content such as links; replaces the `label` text. */
    default?: () => unknown;
};
type __VLS_ModelProps = {
    /** `value` of the selected radio in the group; each radio compares it against its own `value`. */
    modelValue?: string;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_base: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:modelValue": (value: string | undefined) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:modelValue"?: ((value: string | undefined) => any) | undefined;
}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

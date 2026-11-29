type __VLS_Props = {
    /** Plain-text label; use the default slot instead for rich content such as links. */
    label?: string;
    /** Small figure right-aligned on the label row, such as the number of matching results. */
    count?: number | string;
    /** Helper text under the label, linked to the input through `aria-describedby`. */
    description?: string;
    /** Dims the row and blocks interaction; the checked state is preserved. */
    disabled?: boolean;
    /** Bolds the label while checked, as the filter lists do. */
    emphasizeChecked?: boolean;
};
type __VLS_Slots = {
    /** Small glyph between the box and the label, e.g. a file-type or brand icon; decorative, hidden from assistive tech. */
    icon?: () => unknown;
    /** Rich label content such as links; replaces the `label` text. */
    default?: () => unknown;
};
type __VLS_ModelProps = {
    /** Checked state; two-way bound with `v-model`. */
    modelValue?: boolean;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_base: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:modelValue": (value: boolean) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:modelValue"?: ((value: boolean) => any) | undefined;
}>, {
    emphasizeChecked: boolean;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

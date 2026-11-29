export interface LanguageOption {
    /** Language code written to the model, such as `de`. */
    value: string;
    /** Name of the language in that language ("Deutsch"); shown in the list and read out by screen readers. */
    label: string;
    /** Text on the closed control; the uppercased `value` when left out. */
    short?: string;
}
type __VLS_Props = {
    /** Accessible name of the control; pass a translation. */
    label: string;
    /** The languages on offer, in display order. */
    options: LanguageOption[];
    /** Stretches the control to the width of its container, for the stacked list in the small-screen menu. */
    block?: boolean;
};
type __VLS_ModelProps = {
    /** `value` of the chosen language; bind with `v-model`. */
    modelValue?: string;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_export: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:modelValue": (value: string | undefined) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:modelValue"?: ((value: string | undefined) => any) | undefined;
}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

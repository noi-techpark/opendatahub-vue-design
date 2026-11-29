type __VLS_Props = {
    /** Accessible name; keep it as the setting's name even when a visible label sits next to it. */
    label: string;
    /** Dims the switch and blocks interaction; the current state is preserved. */
    disabled?: boolean;
};
type __VLS_ModelProps = {
    /** On/off state; two-way bound with `v-model`, true when the switch is on. */
    modelValue?: boolean;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_export: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:modelValue": (value: boolean) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:modelValue"?: ((value: boolean) => any) | undefined;
}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

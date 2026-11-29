export interface TabItem {
    /** Identifier written to the model; it is also the name of the slot holding this tab's panel. */
    value: string;
    /** Visible tab text; read together with `count` as the tab's name. */
    label: string;
    /** Muted figure after the label, such as the number of entries in the panel. */
    count?: number | string;
}
type __VLS_Props = {
    /** Tabs in order; each one needs a slot named after its `value` for its panel. */
    tabs: TabItem[];
    /** Accessible name of the tab list. */
    label: string;
};
type __VLS_Slots = {
    /** Panel content of the tab whose `value` equals the slot name; only the active panel is mounted. */
    [tabValue: string]: () => unknown;
};
type __VLS_ModelProps = {
    /** `value` of the active tab; set it up front to choose the initial tab. */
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

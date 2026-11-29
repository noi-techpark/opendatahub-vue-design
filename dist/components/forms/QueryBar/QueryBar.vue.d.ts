import { SelectOption } from '../Select/Select.vue';
type __VLS_Props = {
    /** Columns offered in the condition's field dropdown; `value` is what `v-model:field` receives. */
    fields: SelectOption[];
    /** Comparison operators offered in the condition's operator dropdown, e.g. equals or contains. */
    operators: SelectOption[];
    /** Hint inside the free-text search box. */
    searchPlaceholder?: string;
    /** Accessible name of the free-text search box, which has no visible label; pass a translation. */
    searchLabel?: string;
    /** Lead-in word before the condition controls; pass a translation. */
    whereLabel?: string;
    /** Accessible name of the field dropdown; pass a translation. */
    fieldLabel?: string;
    /** Accessible name of the operator dropdown; pass a translation. */
    operatorLabel?: string;
    /** Accessible name of the condition's value input, which has no visible label; pass a translation. */
    valueLabel?: string;
    /** Text of the dashed button that requests another condition row; pass a translation. */
    addConditionLabel?: string;
    /** Text of the submit button; pass a translation. */
    runLabel?: string;
    /** Text of the export button; pass a translation. */
    exportLabel?: string;
    /** Text of the button that saves the current query; pass a translation. */
    saveLabel?: string;
};
type __VLS_ModelProps = {
    /** Free-text query searched across all fields, independent of the condition. */
    'search'?: string;
    /** `value` of the selected field option for the condition. */
    'field'?: string;
    /** `value` of the selected operator option for the condition. */
    'operator'?: string;
    /** Right-hand operand of the condition, as typed text. */
    'value'?: string;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_export: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    save: () => any;
    run: () => any;
    export: () => any;
    "add-condition": () => any;
    "update:search": (value: string) => any;
    "update:field": (value: string | undefined) => any;
    "update:operator": (value: string | undefined) => any;
    "update:value": (value: string) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    onSave?: (() => any) | undefined;
    onRun?: (() => any) | undefined;
    onExport?: (() => any) | undefined;
    "onAdd-condition"?: (() => any) | undefined;
    "onUpdate:search"?: ((value: string) => any) | undefined;
    "onUpdate:field"?: ((value: string | undefined) => any) | undefined;
    "onUpdate:operator"?: ((value: string | undefined) => any) | undefined;
    "onUpdate:value"?: ((value: string) => any) | undefined;
}>, {
    saveLabel: string;
    searchPlaceholder: string;
    searchLabel: string;
    whereLabel: string;
    fieldLabel: string;
    operatorLabel: string;
    valueLabel: string;
    addConditionLabel: string;
    runLabel: string;
    exportLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

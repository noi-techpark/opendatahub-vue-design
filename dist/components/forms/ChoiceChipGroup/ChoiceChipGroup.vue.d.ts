export interface ChoiceChipOption {
    /** Identifier written to the model when the pill is picked. */
    value: string;
    /** Visible text of the pill. */
    label: string;
    /** Makes this one pill unselectable while the others stay usable. */
    disabled?: boolean;
}
type __VLS_Props = {
    /** Pills in display order; the model holds the `value` of the selected one. */
    options: ChoiceChipOption[];
    /** Accessible name of the group; give this or `labelledby`, since a radio group without a name is announced without context. */
    label?: string;
    /** Id of a visible element that names the group, used instead of `label`. */
    labelledby?: string;
    /** Disables every pill. */
    disabled?: boolean;
};
type __VLS_ModelProps = {
    /** `value` of the selected pill, or undefined while nothing is chosen. A choice cannot be cleared by the user. */
    modelValue?: string | undefined;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_export: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:modelValue": (value: string | undefined) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:modelValue"?: ((value: string | undefined) => any) | undefined;
}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

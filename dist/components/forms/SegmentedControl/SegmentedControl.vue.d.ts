export interface SegmentedOption {
    /** Identifier written to the model when the segment is picked. */
    value: string;
    /** Visible text of the segment. */
    label: string;
    /** Makes this one segment unselectable while the others stay usable. */
    disabled?: boolean;
}
type __VLS_Props = {
    /** Segments in display order; the model holds the `value` of the selected one. */
    options: SegmentedOption[];
    /** `square` and `pill` draw an outlined track around the segments; `plain` drops the track and spaces them apart. */
    shape?: 'square' | 'pill' | 'plain';
    /** Track height and text size; ignored by the `plain` shape, which has fixed segment height. */
    size?: 'sm' | 'md' | 'lg';
    /** Stretches the control to its container and shares the width equally among segments. */
    block?: boolean;
    /** Lets a click on the selected item clear the value (the "any" state of Yes/No pills). */
    allowDeselect?: boolean;
};
type __VLS_ModelProps = {
    /** `value` of the selected segment, or undefined when none is selected. */
    modelValue?: string | undefined;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_export: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:modelValue": (value: string | undefined) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:modelValue"?: ((value: string | undefined) => any) | undefined;
}>, {
    size: "sm" | "md" | "lg";
    shape: "plain" | "square" | "pill";
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

type __VLS_Props = {
    /** Radios share a group through `name`; without it arrow-key navigation would not work. */
    name: string;
    /** Value written to the model when this card is picked; unique within the radio group. */
    value: string;
    /** Bold headline of the card; it is the radio's accessible name. */
    title: string;
    /** Supporting sentence under the title, linked to the radio through `aria-describedby`; leave it out with `compact`. */
    description?: string;
    /** One line, no description: the Individual / Business style. */
    compact?: boolean;
    /** Dims the card and makes it unselectable. */
    disabled?: boolean;
};
type __VLS_ModelProps = {
    /** `value` of the selected card in the group; each card compares it against its own `value`. */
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

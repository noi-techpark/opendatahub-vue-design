import { SelectOption } from '../Select/Select.vue';
type __VLS_Props = {
    /** Choices of the sort dropdown; the dropdown is not rendered when the list is empty or omitted. */
    sortOptions?: SelectOption[];
    /** Hint shown inside the empty search field; it does not replace the accessible label. */
    placeholder?: string;
    /** Accessible name of the search field, which has no visible label; pass a translation. */
    inputLabel?: string;
    /** Text of the submit button; pass a translation. */
    submitLabel?: string;
    /** Accessible name of the sort dropdown, read by screen readers instead of the visible prefix; pass a translation. */
    sortLabel?: string;
    /** Visible text in front of the selected sort option; hidden from assistive tech, so keep it short. */
    sortPrefix?: string;
};
type __VLS_ModelProps = {
    /** Current text of the search field; updates on every keystroke, not only on submit. */
    'query'?: string;
    /** `value` of the chosen sort option; changing it does not submit the form. */
    'sort'?: string;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_export: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    submit: (query: string) => any;
    "update:query": (value: string) => any;
    "update:sort": (value: string | undefined) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    onSubmit?: ((query: string) => any) | undefined;
    "onUpdate:query"?: ((value: string) => any) | undefined;
    "onUpdate:sort"?: ((value: string | undefined) => any) | undefined;
}>, {
    inputLabel: string;
    submitLabel: string;
    sortLabel: string;
    sortPrefix: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

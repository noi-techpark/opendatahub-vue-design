export interface HeroTopic {
    /** Pill text; also the key in the list, so keep it unique. */
    label: string;
    /** Destination of the pill link, typically a pre-filtered search. */
    href: string;
}
type __VLS_Props = {
    /** Main heading (h1); line breaks in the string are kept. */
    title: string;
    /** Small uppercase line above the heading; hidden when empty. */
    eyebrow?: string;
    /** Lead paragraph under the heading; hidden when empty. */
    description?: string;
    /** Hint inside the empty field; it does not replace the accessible name, see `inputLabel`. */
    placeholder?: string;
    /** Visually hidden label that names the search field; pass a translation. */
    inputLabel?: string;
    /** Text of the submit button; pass a translation. */
    submitLabel?: string;
    /** Quick links shown as pills under the form; the row is hidden when empty. */
    topics?: HeroTopic[];
    /** Heading of the topics row, also its accessible list name; pass a translation. */
    topicsLabel?: string;
};
type __VLS_ModelProps = {
    /** Current search text; typing updates it, so bind it with `v-model:query` to read or preset the field. */
    'query'?: string;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_export: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    submit: (query: string) => any;
    "update:query": (value: string) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    onSubmit?: ((query: string) => any) | undefined;
    "onUpdate:query"?: ((value: string) => any) | undefined;
}>, {
    inputLabel: string;
    submitLabel: string;
    topics: HeroTopic[];
    topicsLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

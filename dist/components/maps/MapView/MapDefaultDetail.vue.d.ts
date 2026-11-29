export interface DetailField {
    /** Property to show. */
    key: string;
    /** Label of the row; the key, made readable, without it. */
    label?: string;
    /** How the value is written. */
    format?: 'text' | 'number' | 'date' | 'datetime' | 'url';
}
type __VLS_Props = {
    headingId: string;
    title: string;
    kind?: string;
    properties: Record<string, unknown>;
    fields?: DetailField[];
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

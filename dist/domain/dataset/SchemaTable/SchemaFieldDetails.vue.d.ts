import { SchemaField, SchemaTableLabels } from './SchemaTable.vue';
type __VLS_Props = {
    field: SchemaField;
    labels: SchemaTableLabels;
    /** Link to this field, or undefined where the page cannot build one. */
    link?: string;
    /** Space on the left that lines the panel up under the field's name. */
    indent: number;
    format: (value: number) => string;
    /** Chooses the singular or plural form of a count by the locale's plural rule. */
    plural: (count: number) => 'one' | 'other';
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

export interface FieldValue {
    /** Value as it appears in the data; also the row key, so keep it unique within the field. */
    value: string;
    /** Pre-formatted number of records holding the value, e.g. "1,204". */
    count: string;
    /** Share of all records, 0–100. */
    percent: number;
}
export interface InspectedField {
    /** Field name as in the schema; drawn in monospace and used as the key of the `selected` model. */
    id: string;
    /** Data type shown in the type badge, e.g. `string` or `number`. */
    type: string;
    /** Pre-formatted count of distinct values. */
    distinct: string;
    /** Pre-formatted count of null values. */
    nulls: string;
    /** Pre-formatted count of records. */
    total: string;
    /** Most frequent values of the field with their counts, in the order shown; the table is omitted when empty. */
    values?: FieldValue[];
    /** Numeric fields also get a distribution. */
    histogram?: number[];
    /** Names the distribution: it is the histogram's accessible name and the centred caption under it. */
    histogramCaption?: string;
    /** Smallest and largest value, drawn at the left and right end under the histogram. */
    histogramRange?: [string, string];
}
type __VLS_Props = {
    /** Every inspectable field; the `selected` model picks which of them are shown. */
    fields: InspectedField[];
    /** Ids of the fields whose panel starts expanded; later changes are ignored. */
    defaultOpen?: string[];
    /** Placeholder option of the add-field dropdown; pass a translation. */
    addLabel?: string;
    /** Accessible name of the add-field dropdown; pass a translation. */
    addFieldLabel?: string;
    /** Texts of the statistics line and value table; pass translations. `showAll` is the text of the button that fires `show-all`. */
    labels?: {
        distinct: string;
        null: string;
        total: string;
        value: string;
        count: string;
        percentage: string;
        showAll: string;
    };
};
type __VLS_ModelProps = {
    /** Ids of the fields being inspected; the same selection as the schema's Inspect column. */
    'selected'?: string[];
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_export: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:selected": (value: string[]) => any;
    "show-all": (field: string) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:selected"?: ((value: string[]) => any) | undefined;
    "onShow-all"?: ((field: string) => any) | undefined;
}>, {
    labels: {
        distinct: string;
        null: string;
        total: string;
        value: string;
        count: string;
        percentage: string;
        showAll: string;
    };
    addLabel: string;
    addFieldLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

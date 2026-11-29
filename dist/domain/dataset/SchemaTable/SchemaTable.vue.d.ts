export interface SchemaField {
    /** Dotted path, unique in the schema. */
    id: string;
    /** Field name as written in the data, drawn in monospace; indented by its depth in the tree. */
    name: string;
    /** Short explanation drawn under the name. */
    description?: string;
    /** Data type shown in the type badge, e.g. `string` or `number`. */
    type: string;
    /** Storage type shown under the type, e.g. `float64`. */
    subtype?: string;
    /** `object` and `array` fields are group rows that fold their children. */
    group?: 'object' | 'array';
    /** `id` of the group row this field belongs to. */
    parent?: string;
    /** Share of null values, 0–100; the completeness bar and percentage show the rest, and the cell is empty when undefined. */
    nullPercent?: number;
    /** Distinct-value count, right-aligned; pass a pre-formatted string for large numbers. */
    distinct?: number | string;
    /** Strikes the name through, and hides the row unless `showDeprecated` is set. */
    deprecated?: boolean;
}
type __VLS_Props = {
    /** Flat list of fields; nesting comes from each field's `parent`. */
    fields: SchemaField[];
    /** Deprecated fields are hidden unless this is set. */
    showDeprecated?: boolean;
    /** Accessible name of the table region and its caption; pass a translation. */
    caption?: string;
    /** Shows the Inspect column and its checkboxes; turn it off where there is no inspector to send fields to. */
    inspectable?: boolean;
    /** How many rows show before the rest is folded behind a button, for schemas of hundreds of fields; every row shows when it is not set. Rows hidden by folded groups or deprecation do not count. */
    limit?: number;
    /** Text of the button that shows every row, from their number; pass a function in the page's language. */
    showAllLabel?: (total: number) => string;
    /** Text of the button that folds the rows beyond `limit` away again; pass a translation. */
    showFewerLabel?: string;
    /** Column headings and the null suffix and inspect checkbox name; pass translations. */
    labels?: {
        field: string;
        type: string;
        completeness: string;
        distinct: string;
        inspect: string;
        null: string;
    };
};
type __VLS_Slots = {
    /** Next to the Field column heading, such as a help button that explains the notation of the names; keep it small. */
    'field-help'?: () => unknown;
};
type __VLS_ModelProps = {
    /** Fields sent to the Field Inspector. */
    'inspected'?: string[];
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_base: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:inspected": (value: string[]) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:inspected"?: ((value: string[]) => any) | undefined;
}>, {
    caption: string;
    labels: {
        field: string;
        type: string;
        completeness: string;
        distinct: string;
        inspect: string;
        null: string;
    };
    inspectable: boolean;
    limit: number;
    showAllLabel: (total: number) => string;
    showFewerLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

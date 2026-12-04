export interface SchemaValue {
    /** The value as written in the data. */
    value: string;
    /** How many records hold it. */
    count: number;
}
export interface SchemaField {
    /** Dotted path, unique in the schema; it is the name of the field in the details, in the copied path and in `open`. */
    id: string;
    /** Field name as written in the data, drawn in monospace; the part a reader needs inside its parent. */
    name: string;
    /** Short explanation, always visible next to the name. */
    description?: string;
    /** Data type shown in the type badge, e.g. `string` or `list of objects`. */
    type: string;
    /** Storage type shown in the details, e.g. `float64`. */
    subtype?: string;
    /** Marks a field that has nested fields; its name is drawn bold. The nested fields are rows of their own. */
    group?: 'object' | 'array';
    /** `id` of the field this one is nested in; the table indents by it. A field whose parent is not in `fields` is drawn at the top level. */
    parent?: string;
    /** Share of records without a value, 0–100. 100 reads as a field without data; undefined leaves the Filled cell empty. */
    nullPercent?: number;
    /** Distinct-value count shown in the details; pass a pre-formatted string for large numbers. */
    distinct?: number | string;
    /** Strikes the name through and adds the deprecated label. */
    deprecated?: boolean;
    /** The most frequent values with their counts, most frequent first, shown in the details. */
    topValues?: SchemaValue[];
    /** How many values the analysis counted when `topValues` holds only the most frequent of them. */
    topValuesTotal?: number;
}
/** Every string the table writes itself. `{name}` marks a value the table fills in. Pass translations. */
export interface SchemaTableLabels {
    /** Column heading. */
    field: string;
    /** Column heading. */
    type: string;
    /** Column heading of the share of records that hold a value. */
    filled: string;
    /** Column heading. */
    description: string;
    /** Replaces the Filled bar of a field that no record holds a value for. */
    noData: string;
    /** Marks a deprecated field next to its name. */
    deprecated: string;
    /** Tooltip of the details button of a closed row. */
    details: string;
    /** Tooltip of the details button of the open row. */
    hideDetails: string;
    /** Accessible name of the details button: `{path}`. */
    detailsFor: string;
    /** Link-style button that copies the field's path. */
    copyPath: string;
    /** Link-style button that copies `linkFor(id)`. */
    copyLink: string;
    /** Shown on the copy button after a successful copy. */
    copied: string;
    /** Shown on the copy button when the clipboard refused the copy. */
    copyFailed: string;
    /** Distinct values when there is one: `{count}`. */
    distinctOne: string;
    /** Distinct values otherwise: `{count}`. */
    distinctOther: string;
    /** Heading of the most frequent values. */
    topValues: string;
    /** After that heading when only the most frequent values were kept: `{shown}` and `{total}`. */
    topValuesKept: string;
    /** Button that lists every kept value: `{count}`. */
    showAllValues: string;
    /** Button that goes back to the first values. */
    showFewerValues: string;
}
type __VLS_Props = {
    /** The rows to draw, in reading order, each nested field after its parent. The table draws every one of them, expanded; a page that filters passes the matching rows with the fields that lead to them. */
    fields: SchemaField[];
    /** Accessible name of the table; pass a translation. */
    caption?: string;
    /** Column headings and the other strings the table writes; labels left out keep their English default. */
    labels?: Partial<SchemaTableLabels>;
    /** BCP 47 locale of counts; the browser's when unset. */
    locale?: string;
    /** Text to mark in names and descriptions wherever it occurs, ignoring case, for a search match. */
    highlight?: string;
    /** Builds the link that Copy link copies, from the field's `id`; the page knows its own URL scheme. Without it the button is not drawn. */
    linkFor?: (id: string) => string;
    /** Brings this field's row to the middle of the view when it is set or first shown. */
    scrollTo?: string;
};
type __VLS_Slots = {
    /** Next to the Field column heading, such as a help button that explains the notation of the names; keep it small. */
    'field-help'?: () => unknown;
};
type __VLS_ModelProps = {
    /** `id` of the field whose details are open, or undefined; set it to open a field, such as one a link points at. */
    'open'?: string | undefined;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_base: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:open": (value: string | undefined) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:open"?: ((value: string | undefined) => any) | undefined;
}>, {
    caption: string;
    highlight: string;
    labels: Partial<SchemaTableLabels>;
    locale: string;
    linkFor: (id: string) => string;
    scrollTo: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

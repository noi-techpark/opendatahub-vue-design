export interface ExploreColumn {
    /** Property of the row shown in this column; also names the `cell-<key>` slot. */
    key: string;
    /** Column heading, set in the monospace face. */
    label: string;
    /** Data type drawn as a badge under the label. */
    type: string;
    /** Distinct values or range, drawn next to the type. */
    summary?: string;
    /** Distribution of the column's values, drawn as a small histogram. */
    bars?: number[];
    /** Numbers read better flush right. */
    align?: 'left' | 'right';
    /** Identifiers, numbers and timestamps are set in the monospace face. */
    mono?: boolean;
}
declare const __VLS_export: <Row extends Record<string, unknown>>(__VLS_props: NonNullable<Awaited<typeof __VLS_setup>>["props"], __VLS_ctx?: __VLS_PrettifyLocal<Pick<NonNullable<Awaited<typeof __VLS_setup>>, "attrs" | "emit" | "slots">>, __VLS_exposed?: NonNullable<Awaited<typeof __VLS_setup>>["expose"], __VLS_setup?: Promise<{
    props: import('vue').PublicProps & __VLS_PrettifyLocal<{
        /** Column definitions in display order; the first one stays pinned while the table scrolls sideways. */
        columns: ExploreColumn[];
        /** Records to show; cells read `row[column.key]`. */
        rows: Row[];
        /** Property of a row that is unique among the rows. */
        rowKey: keyof Row & string;
        /** Accessible name of the table, used for its `<caption>` and for the scrollable region around it; not drawn. */
        caption: string;
    }> & (typeof globalThis extends {
        __VLS_PROPS_FALLBACK: infer P;
    } ? P : {});
    expose: (exposed: {}) => void;
    attrs: any;
    slots: {
        [cell: `cell-${string}`]: (props: {
            row: Row;
            value: unknown;
        }) => unknown;
        /** Bar under the table, e.g. a row count or pagination. */
        footer?: () => unknown;
        /** Message in place of the rows when `rows` is empty. */
        empty?: () => unknown;
    };
    emit: {};
}>) => import('vue').VNode & {
    __ctx?: NonNullable<Awaited<typeof __VLS_setup>>;
};
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_PrettifyLocal<T> = (T extends any ? {
    [K in keyof T]: T[K];
} : {
    [K in keyof T as K]: T[K];
}) & {};

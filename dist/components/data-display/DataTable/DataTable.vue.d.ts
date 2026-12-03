/**
 * Where a column goes when a row turns into a card below `md`:
 * `title` is the card heading, `meta` an unlabelled inline fact on the line under it, `field` a
 * labelled row, `hidden` is left out.
 */
export type DataTableMobileRole = 'title' | 'meta' | 'field' | 'hidden';
/** Where a `cell-*` slot is rendered; lets a cell draw a compact variant in a card. */
export type DataTableCellPlacement = 'cell' | DataTableMobileRole;
export interface DataTableColumn {
    /** Property of each row shown in this column; also names the `cell-<key>` slot and keys the column. */
    key: string;
    /** Column header text, and the field name in a mobile card; a user-facing string, pass a translation. */
    label: string;
    /** Tailwind width/alignment classes for the table cell, e.g. `w-[22%]`. */
    class?: string;
    /**
     * Alias of `mobile: 'title'`, kept for older callers; ignored when `mobile` is set.
     */
    primary?: boolean;
    /**
     * Role in the mobile card. Cards stay scannable only when few columns survive: aim for one title,
     * one `meta` line of short facts (a cell whose row value is empty is skipped there), at most two `field` rows, and `hidden` for the rest, which stays
     * visible in the wide table. Unset: the first column is the title when no column claims it, every
     * other column is a `field`.
     */
    mobile?: DataTableMobileRole;
}
declare const __VLS_export: <Row extends Record<string, unknown>>(__VLS_props: NonNullable<Awaited<typeof __VLS_setup>>["props"], __VLS_ctx?: __VLS_PrettifyLocal<Pick<NonNullable<Awaited<typeof __VLS_setup>>, "attrs" | "emit" | "slots">>, __VLS_exposed?: NonNullable<Awaited<typeof __VLS_setup>>["expose"], __VLS_setup?: Promise<{
    props: import('vue').PublicProps & __VLS_PrettifyLocal<{
        /** Column order and headers; also the keys read from each row. */
        columns: DataTableColumn[];
        /** Data objects, one per row; a cell shows `row[column.key]` unless a `cell-*` slot replaces it. */
        rows: Row[];
        /** Property of a row that is unique among the rows. */
        rowKey: keyof Row & string;
        /** Accessible name of the table; not drawn. */
        caption: string;
        /** Screen-reader header of the actions column, which has no visible heading; pass a translation. */
        actionsLabel?: string;
        /** Width classes of the actions column, for rows that carry more than a menu. */
        actionsClass?: string;
        /** Tighter cells and smaller text, for tables with many columns next to a sidebar. */
        dense?: boolean;
        /** Tailwind `min-w-*` class of the wide table; below it the table scrolls sideways. */
        minWidth?: string;
        /**
         * The whole row opens its page. A cell holds the real link, marked `data-row-link`, which stays the
         * one link keyboard and screen-reader users reach; a click elsewhere in the row (or card) is passed
         * to it, unless it lands on a control of the row or ends a text selection, so text can still be
         * selected and nested buttons and links keep working. Rows shade on hover.
         */
        linkedRows?: boolean;
        /** `aria-level` of each card's title below `md`; match it to the heading above the table so the outline has no gaps. */
        cardHeadingLevel?: 2 | 3 | 4 | 5 | 6;
    }> & (typeof globalThis extends {
        __VLS_PROPS_FALLBACK: infer P;
    } ? P : {});
    expose: (exposed: {}) => void;
    attrs: any;
    slots: {
        [cell: `cell-${string}`]: (props: {
            row: Row;
            value: unknown;
            placement: DataTableCellPlacement;
        }) => unknown;
        /**
         * Per-row controls; adds an unlabelled last column, or the top-right corner of a card. `placement`
         * is `card` below `md`, where there is room for one primary action beside the title and the rest
         * belongs in an overflow menu.
         */
        actions?: (props: {
            row: Row;
            placement: "row" | "card";
        }) => unknown;
        /** Message shown in place of the rows when `rows` is empty. */
        empty?: () => unknown;
        /** Full-width strip under the table, e.g. pagination or a total; drawn only when provided. */
        footer?: () => unknown;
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

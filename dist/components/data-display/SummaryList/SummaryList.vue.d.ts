export interface SummaryItem {
    /** Name of the row, drawn as the `dt`; also the row key, so it must be unique within the list. */
    label: string;
    /** Plain-text value; leave it out when the `value` slot draws the content (a tag, a link). */
    value?: string;
}
type __VLS_Props = {
    /** Label and value rows; labels must be unique because they key the rows. */
    items: SummaryItem[];
    /** `panel` sits on a tinted block with tracked labels; `plain` is a bare key/value list. */
    variant?: 'panel' | 'plain';
    /** Label above the value at every width, for a single-item note. */
    stacked?: boolean;
};
type __VLS_Slots = {
    /** Replaces the value text of one row, e.g. with a tag or link; `item.value` is the fallback content. */
    value?: (props: {
        item: SummaryItem;
    }) => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    variant: "plain" | "panel";
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

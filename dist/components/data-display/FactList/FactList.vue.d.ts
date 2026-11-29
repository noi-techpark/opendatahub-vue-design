export interface FactItem {
    /** Term shown in the first column; also the row key, so it must be unique within the list. */
    label: string;
    /** Plain-text value; leave it out when the `value` slot draws the content. */
    value?: string;
    /** Bold value, for the fact that matters most in the list. */
    strong?: boolean;
    /** Sets the value in a monospace face, for URLs, ids and other literal strings. */
    mono?: boolean;
    /** Secondary line under the value. */
    note?: string;
}
type __VLS_Props = {
    /** Label and value pairs, in display order; labels must be unique because they key the rows. */
    items: FactItem[];
    /** `wide` is the labelled rows of the endpoints block; `compact` fits a sidebar card. */
    variant?: 'compact' | 'wide';
};
type __VLS_Slots = {
    /** Replaces the value text of one fact, e.g. with a link or a copy button; the item's `note` still renders below it. */
    value?: (props: {
        item: FactItem;
    }) => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    variant: "compact" | "wide";
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

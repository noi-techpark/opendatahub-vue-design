type __VLS_Props = {
    /** Total number of pages; the page buttons collapse to the ends and the current neighbours when it is large. */
    pageCount: number;
    /** Accessible name of the navigation landmark; pass a translation. */
    label?: string;
    /** Accessible name of the previous arrow button; pass a translation. */
    previousLabel?: string;
    /** Accessible name of the next arrow button; pass a translation. */
    nextLabel?: string;
    /** Accessible name of a page-number button, whose visible text is only the number; a function so a translation can place the number. */
    pageLabel?: (page: number) => string;
};
type __VLS_Slots = {
    /** Summary text on the left, such as "Showing 1-20 of 134"; it is not announced as a live region. */
    default?: () => unknown;
};
type __VLS_ModelProps = {
    /** Current page, 1-based; the arrows and number buttons change it, and the arrows disable at the ends. */
    'page'?: number;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_base: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:page": (value: number) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:page"?: ((value: number) => any) | undefined;
}>, {
    label: string;
    previousLabel: string;
    nextLabel: string;
    pageLabel: (page: number) => string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

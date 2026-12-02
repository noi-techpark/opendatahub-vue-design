type __VLS_Props = {
    /** Number of active filters, appended in brackets to the mobile filters button; 0 hides it. */
    filterCount?: number;
    /** Sidebar's accessible name, the mobile button text and the drawer title; pass a translation. */
    filtersLabel?: string;
    /** Text of the button that closes the mobile drawer; pass a translation. */
    applyLabel?: string;
    /** Accessible name of the drawer's close icon; pass a translation. */
    closeLabel?: string;
    /** A 220px sidebar instead of 300px, for pages that carry a few filters next to wide content. */
    compact?: boolean;
    /** Drops the sidebar on desktop to give the content the full width, e.g. while a preview is docked. */
    filtersHidden?: boolean;
    /**
     * Fills the height of a flex column, such as AppShell's `fill` content: the sidebar scrolls on its
     * own and the content column is a flex column for a table or a list that scrolls in turn.
     */
    fill?: boolean;
};
type __VLS_Slots = {
    /** Filter controls; shown in a sidebar on desktop and in a left drawer below 1024px, never both at once. */
    filters?: () => unknown;
    /** Main content next to the filters, such as a results list; give it the page gutters (`containerPadding`) since the column itself has none. */
    default?: () => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    closeLabel: string;
    filterCount: number;
    filtersLabel: string;
    applyLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

type __VLS_Props = {
    /** Page heading; the heading level follows `level`. */
    title: string;
    /** Muted number after the title, e.g. the size of a list. */
    count?: number | string;
    /** Intro paragraph under the heading, capped at the prose measure. */
    description?: string;
    /** Renders the title as the page's level 1 heading; set false when a parent already has one. */
    level?: 1 | 2;
};
type __VLS_Slots = {
    /** Primary page actions aligned to the end of the title row; wraps below the title on narrow screens. */
    actions?: () => unknown;
    /** Navigation trail above the title, typically a breadcrumb component. */
    breadcrumb?: () => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

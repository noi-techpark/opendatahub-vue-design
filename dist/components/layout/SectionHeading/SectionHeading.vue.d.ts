type __VLS_Props = {
    /** Heading content; its element level is set by `level`. */
    title: string;
    /** Small accent-coloured uppercase label above the title, to name the category or step. */
    eyebrow?: string;
    /** Muted sentence or two under the title, capped at the prose measure. */
    description?: string;
    /** Heading element rendered, chosen for document outline rather than size. */
    level?: 2 | 3;
    /** Id of the heading element, for a section that names itself with `aria-labelledby`. */
    headingId?: string;
};
type __VLS_Slots = {
    /** Link or button aligned to the end of the heading row, such as "View all"; omitted when empty. */
    action?: () => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    level: 2 | 3;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

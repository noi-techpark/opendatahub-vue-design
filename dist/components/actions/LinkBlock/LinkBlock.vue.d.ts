type __VLS_Props = {
    /** What the button opens, as the person reads it: the button's visible label. */
    label: string;
    /** Address of the button. Without one the button is shown disabled. */
    href?: string;
    /** What the button is for, in a sentence or two above it; the widget frame carries the title. */
    description?: string;
    /** Muted line under the button, such as the table it opens. */
    note?: string;
    /** Marks the destination as another site: an arrow after the label, and it opens in a new tab. */
    external?: boolean;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    external: boolean;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

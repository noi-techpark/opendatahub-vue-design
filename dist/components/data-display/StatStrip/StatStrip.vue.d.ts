export interface Stat {
    /** The figure, already formatted ("240+", "27"); drawn large above the label. */
    value: string;
    /** Short caption under the figure ("datasets"); also the list key, so it must be unique. */
    label: string;
}
type __VLS_Props = {
    /** Heading at the start of the band, also the section's accessible name; a newline breaks the line. */
    title: string;
    /** Figures shown beside the title, four per row on large screens; labels must be unique. */
    stats: Stat[];
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

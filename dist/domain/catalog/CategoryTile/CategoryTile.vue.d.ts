type __VLS_Props = {
    /** Category name; it is the link text, and its first two characters feed the badge when `abbreviation` is not set. */
    title: string;
    /** Destination of the tile; the whole tile is clickable through the title link. */
    href: string;
    /** Shown under the title, e.g. "98 datasets". */
    countLabel?: string;
    /** Two letters in the badge; defaults to the start of the title. */
    abbreviation?: string;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

export interface CategoryExample {
    /** Dataset name shown in the examples list; also its key, so keep it unique within the card. */
    label: string;
    /** Name of another category that holds the same dataset. */
    alsoIn?: string;
}
type __VLS_Props = {
    /** Category name; it is the link text, and its first two characters feed the badge when `abbreviation` is not set. */
    title: string;
    /** Destination of the card; the whole card is clickable through the title link. */
    href: string;
    /** The dataspace the category sits under, shown top right. */
    dataspace: string;
    /** Pre-formatted size line under the title, e.g. "98 datasets"; hidden when empty. */
    countLabel?: string;
    /** Sample datasets listed under a divider; the list is omitted when empty. */
    examples?: CategoryExample[];
    /** Text of the square badge; use it when the first two letters of the title make a poor monogram. */
    abbreviation?: string;
    /** Decorative call to action at the card foot; the title link is the real target, so this is hidden from assistive technology. */
    openLabel?: string;
    /** Prefix of the chip shown on an example that also belongs to another category; pass a translation. */
    alsoInLabel?: string;
    /** Accessible name of the examples list; pass a translation. */
    examplesLabel?: string;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    examples: CategoryExample[];
    openLabel: string;
    alsoInLabel: string;
    examplesLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

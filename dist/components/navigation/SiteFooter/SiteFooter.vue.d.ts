export interface FooterLink {
    /** Visible link text; also the link's key within its group, so keep it unique there. */
    label: string;
    /** Link target; an internal path goes through the app's link component, anything else is a plain anchor (`mailto:` works). */
    href: string;
    /** Leaves the platform: opens in a new tab and shows the arrow. */
    external?: boolean;
    /** Bold and underlined, to single out the main link of a group. */
    emphasis?: boolean;
}
export interface FooterGroup {
    /** Column heading; it also names that column's navigation landmark, so keep titles unique. */
    title: string;
    /** Links of the column, top to bottom. */
    links: FooterLink[];
}
type __VLS_Props = {
    /** Link columns shown beside the logo block. */
    groups: FooterGroup[];
    /** Short sentence under the logo; omitted when empty. */
    tagline?: string;
    /** Alt text of the logo; pass a translation. */
    logoAlt?: string;
    /** Accessible name of the footer landmark; pass a translation. */
    label?: string;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    label: string;
    logoAlt: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

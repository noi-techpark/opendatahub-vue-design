export interface SectionNavItem {
    /** Visible link text; also the item's key, so keep labels unique. */
    label: string;
    /** Where the link goes: usually `#section-id` on the same page, but any path works. */
    href: string;
    /** Marks the section being read with `aria-current="location"` and a heavier weight; set it on one item. */
    current?: boolean;
}
type __VLS_Props = {
    /** The sections in page order. */
    items: SectionNavItem[];
    /** Accessible name of the navigation landmark; pass a translation. */
    label: string;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

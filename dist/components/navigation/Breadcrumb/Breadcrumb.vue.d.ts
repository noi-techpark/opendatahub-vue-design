export interface BreadcrumbItem {
    /** Visible crumb text; the last one names the current page. */
    label: string;
    /** Link target of an ancestor crumb; ignored on the last item, which is never a link. */
    href?: string;
}
type __VLS_Props = {
    /** Trail from the root to the current page, which must be last; earlier items without `href` render as plain text. */
    items: BreadcrumbItem[];
    /** Draws the circular back button before the trail. */
    backHref?: string;
    /** Accessible name and tooltip of the back button; pass a translation. */
    backLabel?: string;
    /** `md` bolds the current page; `sm` is the quieter trail above a page header. */
    size?: 'sm' | 'md';
    /** Accessible name of the navigation landmark; pass a translation. */
    label?: string;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    label: string;
    size: "sm" | "md";
    backLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

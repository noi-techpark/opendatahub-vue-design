export interface TabNavItem {
    /** Visible tab text; read together with `count` as the link's name. */
    label: string;
    /** Destination, also the item's key; an internal path goes through the app's link component (`provideLinkComponent`), anything else is a plain anchor. */
    href: string;
    /** Marks the page being viewed with `aria-current` and an accent underline; set it on one item. */
    current?: boolean;
    /** Muted figure after the label, such as the number of entries behind the tab. */
    count?: number | string;
}
type __VLS_Props = {
    /** Tabs in order; the strip scrolls sideways when they do not fit and starts with the current one in view. */
    items: TabNavItem[];
    /** Accessible name of the navigation landmark. */
    label: string;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

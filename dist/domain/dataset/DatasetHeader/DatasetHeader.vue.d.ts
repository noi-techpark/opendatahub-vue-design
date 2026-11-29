import { TabNavItem } from '../../../components/navigation/TabNav/TabNav.vue';
type __VLS_Props = {
    /** Dataset name, rendered as the page's `h1`. */
    title: string;
    /** Short summary under the title. */
    description?: string;
    /** Section navigation drawn under the header, whose own rule then closes it; hidden when empty. */
    tabs?: TabNavItem[];
    /** Accessible name of the tab navigation; pass a translation whenever `tabs` is set. */
    tabsLabel?: string;
};
type __VLS_Slots = {
    /** Trail above the header, e.g. a Breadcrumb; omitted when empty. */
    breadcrumb?: () => unknown;
    /** Tags above the title: access, lifecycle, real-time, domain. */
    badges?: () => unknown;
    /** Bookmark, notifications, request access. */
    actions?: () => unknown;
    /** Lines under the description: update time, sources, distribution summary. */
    default?: () => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    tabs: TabNavItem[];
    tabsLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

export interface NotificationItem {
    /** Stable key for the list rendering; must be unique within `items`. */
    id: string;
    /** First line, the event headline; bold when `unread`. */
    title: string;
    /** Second, muted line with context such as the changed field and how long ago. */
    detail: string;
    /** Marks the item with an accent dot, bold title and a spoken `unreadLabel` prefix. */
    unread?: boolean;
    /** Makes the whole item a link to this destination; without it the item is plain text. */
    href?: string;
}
type __VLS_Props = {
    /** Notifications in display order; those with `unread` are bold with an accent dot, and those with `href` are links. */
    items: NotificationItem[];
    /** Total unread, which may exceed the loaded items; the badge in the header is hidden at 0. */
    unreadCount?: number;
    /** Heading of the list; pass a translation. */
    title?: string;
    /** Word after the count in the header, and spoken before each unread item for screen readers; pass a translation. */
    unreadLabel?: string;
    /** Text of the footer link to the full list; pass a translation. */
    viewAllLabel?: string;
    /** Destination of the footer link; the default `#` is a placeholder for apps to replace. */
    viewAllHref?: string;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    title: string;
    unreadLabel: string;
    unreadCount: number;
    viewAllLabel: string;
    viewAllHref: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

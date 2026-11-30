import { Component } from 'vue';
export interface HeaderUser {
    /** Full name, used in the avatar link's accessible name. */
    name: string;
    /** Letters shown in the avatar, usually one or two. */
    initials: string;
}
export interface NavItem {
    /** Link text; also the item's key, so keep labels unique. */
    label: string;
    /** Plain URL, rendered as a normal anchor; ignored when `to` is set. */
    href?: string;
    /** Router location, rendered through `linkAs` instead of an anchor. */
    to?: string | Record<string, unknown>;
    /** Marks the page being viewed with `aria-current` and an accent underline. */
    current?: boolean;
}
type __VLS_Props = {
    /** Words separated by "/" are stacked on separate lines in the wordmark. */
    productName: string;
    /** Primary links: inline from `md` up and inside the menu drawer below; the bar shows no navigation when empty. */
    navItems?: NavItem[];
    /** Component for links that carry `to`; defaults to the one given to `provideLinkComponent`. */
    linkAs?: string | Component;
    /** Target of the wordmark link; use `homeTo` instead for client-side routing. */
    homeHref?: string;
    /** Router location for the wordmark; takes precedence over `homeHref` and renders through `linkAs`. */
    homeTo?: string;
    /** Alt text of the logo mark at the right edge, which is also the name of its link; pass a translation. */
    logoAlt?: string;
    /** Where the logo mark at the right edge leads, in the same tab; the library has no default, so without it the logo is an image and not a link. */
    logoHref?: string;
    /** Name of the small-screen menu button and the title of the drawer it opens; pass a translation. */
    menuLabel?: string;
    /** Accessible name of the navigation landmark, used for both the bar and the drawer copy; pass a translation. */
    navLabel?: string;
    /** Signed-in state: shows the notifications bell and the avatar, which stay visible on small screens. */
    user?: HeaderUser;
    /** Unread total shown as a badge on the bell and added to its accessible name; hidden at 0. */
    notificationCount?: number;
    /** Accessible name of the bell button; pass a translation. */
    notificationsLabel?: string;
    /** Word after the count in the bell's accessible name ("3 unread"); pass a translation. */
    unreadLabel?: string;
    /** Target of the avatar link; use `accountTo` instead for client-side routing. */
    accountHref?: string;
    /** Router location for the avatar; takes precedence over `accountHref` and renders through `linkAs`. */
    accountTo?: string;
    /** Prefix of the avatar link's accessible name, announced as "prefix: user name"; pass a translation. */
    accountLabel?: string;
    /** Text of the sign-out entry. Giving it turns the avatar into a menu with the profile link and this entry, and enables `signOut`; without it the avatar stays a plain link. Pass a translation. */
    signOutLabel?: string;
    /** Text of the profile entry in the avatar menu, which links to `accountHref` or `accountTo`; pass a translation. */
    profileLabel?: string;
    /** Accessible name of the close icon of the small-screen menu drawer; pass a translation. */
    closeLabel?: string;
};
type __VLS_Slots = {
    /** Header buttons such as a language switcher or sign-in; rendered twice, so the content must work in both places. */
    actions?: (props: {
        /** `bar` is the header itself (large screens only); `menu` is the stacked list in the small-screen drawer. */
        placement: 'bar' | 'menu';
    }) => unknown;
    /** Content of the popover opened by the bell; the bell is drawn only when it is provided. */
    notifications?: () => unknown;
    /** Beside the wordmark, outside its link: the environment tag of a non-production deployment. */
    environment?: () => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    signOut: () => any;
}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{
    onSignOut?: (() => any) | undefined;
}>, {
    closeLabel: string;
    navItems: NavItem[];
    homeHref: string;
    logoAlt: string;
    menuLabel: string;
    navLabel: string;
    notificationCount: number;
    notificationsLabel: string;
    unreadLabel: string;
    accountHref: string;
    accountLabel: string;
    profileLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

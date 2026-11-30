import { Component } from 'vue';
import { AccountNavGroup } from '../AccountNav/AccountNav.vue';
import { HeaderUser, NavItem } from '../../../components/navigation/AppHeader/AppHeader.vue';
type __VLS_Props = {
    /** Wordmark text of the header; "/" stacks words on separate lines. */
    productName: string;
    /** Signed-in person: drawn in the header avatar and at the top of the sidebar. */
    user: HeaderUser;
    /** Under the user's name in the sidebar, e.g. "Basic access · Individual". */
    userSummary?: string;
    /** Sidebar sections, passed through to `AccountNav`. */
    groups: AccountNavGroup[];
    /** Name of the section on screen; the label of the button that opens the sidebar below lg. */
    currentLabel: string;
    /** Top-level links in the header bar, not the account sidebar. */
    navItems?: NavItem[];
    /** Unread count on the header bell; the bell itself needs the `notifications` slot. */
    notificationCount?: number;
    /** Component for items and header links that carry `to`; defaults to the one given to `provideLinkComponent`. */
    linkAs?: string | Component;
    /** Plain URL of the wordmark link. */
    homeHref?: string;
    /** Router location of the wordmark; wins over `homeHref` and renders through `linkAs`. */
    homeTo?: string;
    /** Plain URL of the avatar link, usually the account overview. */
    accountHref?: string;
    /** Router location of the avatar; wins over `accountHref` and renders through `linkAs`. */
    accountTo?: string;
    /** Accessible name of the header navigation; pass a translation. */
    navLabel?: string;
    /** Label of the header's small-screen menu button; pass a translation. */
    menuLabel?: string;
    /** Alt text of the logo mark in the header, which is also the name of its link; pass a translation. */
    logoAlt?: string;
    /** Where the logo mark in the header leads, in the same tab; without it the logo is an image and not a link. */
    logoHref?: string;
    /** Text of the link that jumps to the main content; pass a translation. */
    skipLabel?: string;
    /** Prefix of the avatar link's accessible name; pass a translation. */
    accountLabel?: string;
    /** Text of the sign-out entry; giving it turns the avatar into a menu with the profile link and this entry. Pass a translation. */
    signOutLabel?: string;
    /** Text of the profile entry in the avatar menu; pass a translation. */
    profileLabel?: string;
    /** Accessible name of the close icon of the two drawers, the header menu and the sidebar; pass a translation. */
    closeLabel?: string;
    /** Accessible name of the header bell; pass a translation. */
    notificationsLabel?: string;
    /** Word after the count in the bell's accessible name; pass a translation. */
    unreadLabel?: string;
    /** Badge on the sidebar items that are not built yet; pass a translation. */
    laterLabel?: string;
    /** Accessible name of the sidebar and the title of the drawer that holds it below lg; pass a translation. */
    sidebarLabel?: string;
};
type __VLS_Slots = {
    /** Beside the wordmark: the tag of a non-production environment, usually an `EnvironmentTag`. */
    environment?: () => unknown;
    /** Between the header and the sidebar: notices that concern the whole app, each drawing its own gutters. */
    notices?: () => unknown;
    /** Page content of the selected section, filling the width next to the sidebar, which stays flush with the left edge. */
    default?: () => unknown;
    /** Extra controls in the header, e.g. a language switch; `placement` is `bar` in the top bar and `menu` in the small-screen menu. */
    'header-actions'?: (props: {
        placement: 'bar' | 'menu';
    }) => unknown;
    /** Popover content opened by the header bell; the bell is drawn only when this slot is provided. */
    notifications?: () => unknown;
    /** Bottom of the sidebar, e.g. a sign-out button; shown in the drawer too. */
    'nav-footer'?: () => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    signOut: () => any;
}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{
    onSignOut?: (() => any) | undefined;
}>, {
    closeLabel: string;
    navItems: NavItem[];
    homeHref: string;
    menuLabel: string;
    navLabel: string;
    notificationCount: number;
    accountHref: string;
    skipLabel: string;
    sidebarLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

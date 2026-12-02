import { HeaderUser, NavItem } from '../../navigation/AppHeader/AppHeader.vue';
export interface SiteShellLink {
    /** Visible text; pass a translation. */
    label: string;
    /** Destination. A link without one is drawn as a button that emits the matching event instead. */
    href?: string;
}
type __VLS_Props = {
    /** Words separated by "/" are stacked on separate lines in the wordmark; pass a translation. */
    productName: string;
    /** Primary links of the header, inline from `md` and in the menu drawer below. */
    navItems?: NavItem[];
    /** Target of the wordmark link. */
    homeHref?: string;
    /** Alt text of the logo mark in the header, which is also the name of its link; pass a translation. */
    logoAlt?: string;
    /** Where the logo mark in the header leads, in the same tab; without it the logo is an image and not a link. */
    logoHref?: string;
    /** Name of the small-screen menu button; pass a translation. */
    menuLabel?: string;
    /** Accessible name of the header's navigation landmark; pass a translation. */
    navLabel?: string;
    /** Text of the link that jumps to the main content; pass a translation. */
    skipLabel?: string;
    /** Signed-in person: the avatar becomes the account link and Log in and Register disappear. */
    user?: HeaderUser;
    /** Target of the avatar link. */
    accountHref?: string;
    /** Prefix of the avatar link's accessible name; pass a translation. */
    accountLabel?: string;
    /** Text of the sign-out entry; giving it turns the avatar into a menu with the profile link and this entry. Pass a translation. */
    signOutLabel?: string;
    /** Text of the profile entry in the avatar menu; pass a translation. */
    profileLabel?: string;
    /** Accessible name of the close icon of the small-screen menu drawer; pass a translation. */
    closeLabel?: string;
    /** Unread total on the bell; hidden at 0. */
    notificationCount?: number;
    /** Accessible name of the bell; pass a translation. */
    notificationsLabel?: string;
    /** Word after the count in the bell's accessible name; pass a translation. */
    unreadLabel?: string;
    /** The "Send a request" button; omitted when not given. */
    requestLink?: SiteShellLink;
    /** "Log in", for an anonymous visitor. */
    signInLink?: SiteShellLink;
    /** "Register", for an anonymous visitor. */
    registerLink?: SiteShellLink;
    /** The frame is as tall as the window and the page fills the height below the header; see `AppShell`. */
    fill?: boolean;
};
type __VLS_Slots = {
    /** Beside the wordmark: the tag of a non-production environment, usually an `EnvironmentTag`. */
    environment?: () => unknown;
    /** Controls placed before the standard ones, such as a language switch; rendered twice, so the content must work in both places. */
    'header-actions'?: (props: {
        placement: 'bar' | 'menu';
    }) => unknown;
    /** Content of the popover opened by the bell; the bell is drawn only for a signed-in `user` and when this slot is provided. */
    notifications?: () => unknown;
    /** Between the header and the page: notices that concern the whole app. */
    notices?: () => unknown;
    /** The page, in a full-width `<main id="main">`; each page chooses its own width. */
    default?: () => unknown;
    /** After the page, usually a `SiteFooter`. */
    footer?: () => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    signOut: () => any;
    signIn: () => any;
    register: () => any;
}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{
    onSignOut?: (() => any) | undefined;
    onSignIn?: (() => any) | undefined;
    onRegister?: (() => any) | undefined;
}>, {
    fill: boolean;
    navItems: NavItem[];
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

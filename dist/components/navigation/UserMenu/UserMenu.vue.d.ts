export interface UserMenuUser {
    /** Full name shown beside the avatar. */
    name: string;
    /** Letters shown in the avatar, usually one or two. */
    initials: string;
}
export interface UserMenuTool {
    /** Stable identifier; also the list key, so keep it unique. */
    id: string;
    /** Visible link text; pass a translation. */
    label: string;
    /** Where the tool lives; only `http:` and `https:` URLs are shown, anything else is dropped. */
    url: string;
}
type __VLS_Props = {
    /** `bar` is the header on large screens, `menu` the stacked list in the small-screen drawer; use the `placement` of the header's `actions` slot. */
    placement: 'bar' | 'menu';
    /** The signed-in person; leave it out for an anonymous visitor, who gets a sign-in button instead. */
    user?: UserMenuUser;
    /** The tools the person can open, in display order; links, not buttons, so they open in a new tab too. */
    tools?: UserMenuTool[];
    /** Target of the account link; left out when empty or not an `http:` or `https:` URL. */
    accountHref?: string;
    /** Text of the sign-in button; pass a translation. */
    signInLabel?: string;
    /** Text of the sign-out entry; pass a translation. */
    signOutLabel?: string;
    /** Text of the account link; pass a translation. */
    accountLabel?: string;
    /** Accessible name of the menu and its trigger; pass a translation. */
    menuLabel?: string;
    /** Eyebrow above the tools in the stacked list; pass a translation. */
    toolsLabel?: string;
    /** The whole sentence naming the person in the stacked list ("Signed in as Edda Editor"); pass a translation. */
    signedInLabel?: string;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    signOut: () => any;
    signIn: () => any;
}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{
    onSignOut?: (() => any) | undefined;
    onSignIn?: (() => any) | undefined;
}>, {
    menuLabel: string;
    accountLabel: string;
    signOutLabel: string;
    tools: UserMenuTool[];
    signInLabel: string;
    toolsLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

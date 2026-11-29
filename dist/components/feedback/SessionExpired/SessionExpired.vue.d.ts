type __VLS_Props = {
    /** Whether the sign-in has ended; the parent owns this, the component only decides between dialog and banner. */
    open: boolean;
    /** Heading of the dialog and of the banner; pass a translation. */
    title: string;
    /** Explains that the sign-in ended and what to do; pass a translation. */
    message: string;
    /** Label of the button that signs in again; pass a translation. */
    signInAgainLabel: string;
    /** Label of the button that signs out instead; pass a translation. */
    signOutLabel: string;
    /** Accessible name of the dialog's close button; pass a translation. */
    closeLabel?: string;
    /** Why the last attempt to sign in again did not work; shown in the dialog and in the banner. */
    failure?: string;
    /** Disables the sign-in button and shows its spinner while an attempt is running. */
    working?: boolean;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    signOut: () => any;
    signInAgain: () => any;
}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{
    onSignOut?: (() => any) | undefined;
    onSignInAgain?: (() => any) | undefined;
}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

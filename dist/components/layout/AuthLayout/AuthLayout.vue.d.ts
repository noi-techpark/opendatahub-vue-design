type __VLS_Props = {
    /** Page heading, rendered as the level 1 heading above the form. */
    title: string;
    /** Alt text of the built-in logo; ignored when the `logo` slot is used. Pass a translation or the brand name. */
    logoAlt?: string;
};
type __VLS_Slots = {
    /** Replaces the built-in Open Data Hub logo above the title. */
    logo?: () => unknown;
    /** Form or sign-in options, stacked vertically with even spacing. */
    default?: () => unknown;
    /** Centred line under the form, such as a link to sign up or reset a password; omitted when empty. */
    footer?: () => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    logoAlt: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

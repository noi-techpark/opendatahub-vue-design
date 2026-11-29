type __VLS_Props = {
    /** Renders a link to the identity provider instead of a `<button>`; ignored while disabled. */
    href?: string;
    /** Native button type, used when there is no `href`; `button` avoids submitting a surrounding form. */
    type?: 'button' | 'submit';
    /** Dims the button and blocks interaction; a disabled `href` button falls back to an inert `<button>`. */
    disabled?: boolean;
};
type __VLS_Slots = {
    /** Provider logo shown before the label. */
    icon?: () => unknown;
    /** Button text, e.g. "Continue with GitHub". */
    default?: () => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    type: "button" | "submit";
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

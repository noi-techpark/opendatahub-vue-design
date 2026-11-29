export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'accent-outline' | 'ghost' | 'link' | 'danger';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';
type __VLS_Props = {
    /** Visual weight; `primary` and `accent` mark the main action, `danger` a destructive one, `link` renders inline text. */
    variant?: ButtonVariant;
    /** Height and padding scale; `link` ignores it and inherits the surrounding font size. */
    size?: ButtonSize;
    /** Renders a link instead of a `<button>`, routed client-side for internal paths; ignored while disabled or loading. */
    href?: string;
    /** Native button type; `button` by default so a button in a form never submits it by accident. */
    type?: 'button' | 'submit' | 'reset';
    /** Dims the button and blocks interaction; a disabled `href` button falls back to an inert `<button>`. */
    disabled?: boolean;
    /** Swaps the leading slot for a spinner and blocks interaction, e.g. while a request is pending. */
    loading?: boolean;
    /** Stretches to the full width of the container. */
    block?: boolean;
};
type __VLS_Slots = {
    /** Icon before the label; replaced by the spinner while `loading`. */
    leading?: () => unknown;
    /** Visible label; wrap icon-only content in `IconButton` instead, which requires an accessible name. */
    default?: () => unknown;
    /** Icon or indicator after the label, such as an arrow for navigation. */
    trailing?: () => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    size: ButtonSize;
    type: "button" | "submit" | "reset";
    variant: ButtonVariant;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

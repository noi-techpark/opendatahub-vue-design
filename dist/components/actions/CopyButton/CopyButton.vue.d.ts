import { ButtonVariant } from '../Button/Button.vue';
type __VLS_Props = {
    /** Text written to the clipboard when clicked. */
    value: string;
    /** Visible button text before copying, or with `iconOnly` the accessible name and tooltip of the icon button (such as "Copy URL"); apps pass a translation. */
    label?: string;
    /** Text shown for two seconds after a copy, announced politely to screen readers; pass a translation. */
    copiedLabel?: string;
    /** Text shown for two seconds when the clipboard write was refused or the API is missing (insecure context), announced politely to screen readers; pass a translation. */
    failedLabel?: string;
    /** Passed to the underlying button; `primary` makes the copy action prominent. */
    variant?: ButtonVariant;
    /** Draws the copy icon alone, in an `IconButton` named and given a tooltip by `label`, for a place where a text button would be heavy, such as beside an address. The icon turns into a check or a cross for two seconds and the result is announced; `variant` does not apply. */
    iconOnly?: boolean;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    copy: (value: string) => any;
    "copy-failed": (value: string) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{
    onCopy?: ((value: string) => any) | undefined;
    "onCopy-failed"?: ((value: string) => any) | undefined;
}>, {
    label: string;
    variant: ButtonVariant;
    copiedLabel: string;
    failedLabel: string;
    iconOnly: boolean;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

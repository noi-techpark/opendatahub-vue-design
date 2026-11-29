import { ButtonVariant } from '../Button/Button.vue';
type __VLS_Props = {
    /** Text written to the clipboard when clicked. */
    value: string;
    /** Visible button text before copying; apps pass a translation. */
    label?: string;
    /** Text shown for two seconds after a copy, announced politely to screen readers; pass a translation. */
    copiedLabel?: string;
    /** Text shown for two seconds when the clipboard write was refused or the API is missing (insecure context), announced politely to screen readers; pass a translation. */
    failedLabel?: string;
    /** Passed to the underlying button; `primary` makes the copy action prominent. */
    variant?: ButtonVariant;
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
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

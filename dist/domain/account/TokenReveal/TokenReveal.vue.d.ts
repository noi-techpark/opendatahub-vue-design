import { TagTone } from '../../../components/data-display/Tag/Tag.vue';
type __VLS_Props = {
    /** The secret; it exists only in this view, which is why the dialog warns about it. */
    value: string;
    /** Token name chosen by the user, shown under the secret. */
    name: string;
    /** Access level granted to the token, shown as a tag. */
    permission: string;
    /** Colour of the permission tag; use a warning or danger tone for broad access. */
    permissionTone?: TagTone;
    /** Expiry date already formatted for the locale. */
    expires: string;
    /** Dialog heading; pass a translation. */
    title?: string;
    /** Bold first sentence of the warning, urging the user to copy now; pass a translation. */
    warningLead?: string;
    /** Rest of the warning, explaining that the value is not stored; pass a translation. */
    warning?: string;
    /** Caption above the token name; pass a translation. */
    nameLabel?: string;
    /** Caption above the permission tag; pass a translation. */
    permissionLabel?: string;
    /** Caption above the expiry date; pass a translation. */
    expiresLabel?: string;
    /** Text of the button that closes the dialog; pass a translation. */
    doneLabel?: string;
    /** Accessible name of the dialog's close icon; pass a translation. */
    closeLabel?: string;
    /** Text of the copy button before it is pressed; pass a translation. */
    copyLabel?: string;
    /** Text the copy button shows for a moment after the token reached the clipboard; pass a translation. */
    copiedLabel?: string;
    /** Text the copy button shows when the clipboard refused the token; pass a translation. */
    copyFailedLabel?: string;
};
type __VLS_ModelProps = {
    /** Whether the dialog is shown; the Done button, Escape and the overlay set it to `false`. */
    'open'?: boolean;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_export: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    done: () => any;
    "update:open": (value: boolean) => any;
    copy: (value: string) => any;
    "copy-failed": (value: string) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    onDone?: (() => any) | undefined;
    "onUpdate:open"?: ((value: boolean) => any) | undefined;
    onCopy?: ((value: string) => any) | undefined;
    "onCopy-failed"?: ((value: string) => any) | undefined;
}>, {
    title: string;
    closeLabel: string;
    copiedLabel: string;
    warning: string;
    permissionTone: TagTone;
    warningLead: string;
    nameLabel: string;
    permissionLabel: string;
    expiresLabel: string;
    doneLabel: string;
    copyLabel: string;
    copyFailedLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

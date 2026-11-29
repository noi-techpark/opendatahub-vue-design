export interface ActiveFilter {
    /** Stable key, passed back in the `remove` payload. */
    id: string;
    /** Text shown in the chip; also part of the remove button's accessible name. */
    label: string;
}
type __VLS_Props = {
    /** Chips to render, in order; the whole component renders nothing when the list is empty. */
    filters: ActiveFilter[];
    /** Lead-in text before the chips; it also names the group for screen readers. Pass a translation. */
    heading?: string;
    /** Text of the button that drops every filter at once; pass a translation. */
    clearLabel?: string;
    /** Prefix of each chip's remove button name, announced as "prefix: filter label"; pass a translation. */
    removeLabel?: string;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    clear: () => any;
    remove: (id: string) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{
    onClear?: (() => any) | undefined;
    onRemove?: ((id: string) => any) | undefined;
}>, {
    removeLabel: string;
    heading: string;
    clearLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

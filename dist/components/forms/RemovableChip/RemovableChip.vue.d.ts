type __VLS_Props = {
    /** Chip text; the remove button's accessible name repeats it so several chips stay distinguishable. */
    label: string;
    /** Prefix of the remove button's accessible name, announced as "prefix: label"; pass a translation. */
    removeLabel?: string;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    remove: () => any;
}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{
    onRemove?: (() => any) | undefined;
}>, {
    removeLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

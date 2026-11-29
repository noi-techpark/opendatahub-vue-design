type __VLS_Props = {
    /** Page heading; pass a translation. */
    title: string;
    /** Says what happened and what to do next; pass a translation. */
    description?: string;
    /** Text of the button that tries again; pass a translation. */
    retryLabel: string;
    /** Text of the link back to the start page; pass a translation. */
    homeLabel: string;
    /** Target of the link back to the start page. */
    homeHref?: string;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    retry: () => any;
}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{
    onRetry?: (() => any) | undefined;
}>, {
    homeHref: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

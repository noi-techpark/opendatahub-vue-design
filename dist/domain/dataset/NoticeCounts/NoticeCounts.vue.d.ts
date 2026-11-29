type __VLS_Props = {
    /** Number of error notices; the pill turns red when above zero. */
    errors: number;
    /** Number of warning notices; the pill turns amber when above zero. */
    warnings: number;
    /** Number of informational notices; the pill stays neutral. */
    info: number;
    /** Screen-reader names of the three counts; pass translations, since the visible text is only the letters E, W and I. Singular and plural are handled by the host. */
    labels?: {
        errors: string;
        warnings: string;
        info: string;
    };
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    labels: {
        errors: string;
        warnings: string;
        info: string;
    };
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

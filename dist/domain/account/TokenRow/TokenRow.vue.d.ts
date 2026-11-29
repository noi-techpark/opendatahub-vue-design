type __VLS_Props = {
    /** Token name chosen by its owner; long names wrap rather than truncate. */
    name: string;
    /** Right-aligned secondary text, e.g. "expires 03.2027". */
    meta?: string;
    /** `danger` colours the meta text red, for a token that has expired or is about to. */
    metaTone?: 'default' | 'danger';
    /** Line under the name for tokens close to expiry or unused for months. */
    warning?: string;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

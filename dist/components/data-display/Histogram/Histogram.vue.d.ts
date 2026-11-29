type __VLS_Props = {
    /** One value per bar; heights are relative to the largest. */
    values: number[];
    /** Chart height: `sm` is an inline sparkline for table rows, `lg` a standalone chart. */
    size?: 'sm' | 'md' | 'lg';
    /** Accessible description; without it the chart is decorative. */
    label?: string;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    size: "sm" | "md" | "lg";
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

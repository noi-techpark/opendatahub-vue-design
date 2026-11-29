export interface StatItem {
    /** The figure, already formatted ("240+", "1.2k"); drawn large above the label. */
    value: string;
    /** Short caption under the figure ("datasets"); also the list key, so it must be unique. */
    label: string;
}
type __VLS_Props = {
    /** Value and label pairs laid out two per row; the label is the item key and must be unique. */
    items: StatItem[];
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

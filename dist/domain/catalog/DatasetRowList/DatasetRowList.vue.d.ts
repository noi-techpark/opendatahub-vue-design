import { DatasetTag } from '../DatasetCard/DatasetCard.vue';
export interface DatasetRowItem {
    /** Stable key for the list; not displayed. */
    id: string;
    /** Dataset name; it is the heading and the link text of the row. */
    title: string;
    /** Destination of the dataset page. */
    href: string;
    /** Tags such as access mode or lifecycle, shown before the distribution count. */
    tags?: DatasetTag[];
    /** Count shown in bold before the formats; hidden when undefined, and 0 renders "0 distributions". */
    distributionCount?: number;
    /** Format names, e.g. "CSV", joined with a middle dot after the count; hidden when empty. */
    formats?: string[];
    /** Name of another category that holds the same dataset. */
    alsoIn?: string;
    /** Pre-formatted last-update text shown top right. */
    updated?: string;
}
type __VLS_Props = {
    /** Datasets to list, one row each. */
    items: DatasetRowItem[];
    /** Accessible name of the list; pass a translation. */
    label: string;
    /** Prefix of the chip shown on an item with `alsoIn`; pass a translation. */
    alsoInLabel?: string;
    /** Noun used after a count of exactly 1; pass a translation. */
    singularDistribution?: string;
    /** Noun used after any other count, including 0; pass a translation. */
    pluralDistribution?: string;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    alsoInLabel: string;
    singularDistribution: string;
    pluralDistribution: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

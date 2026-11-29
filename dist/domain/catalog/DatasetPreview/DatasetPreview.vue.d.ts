import { DatasetTag } from '../DatasetCard/DatasetCard.vue';
export interface PreviewFact {
    /** Term shown in muted text above the value. */
    label: string;
    /** Value shown in bold under the label. */
    value: string;
}
export interface PreviewDistribution {
    /** Stable key for the list; not displayed. */
    id: string;
    /** Distribution name, shown in bold on the left. */
    name: string;
    /** Format badge, e.g. "CSV". */
    format: string;
    /** Where a precise quality rule exists and it is broken; written in words next to an icon. */
    issue?: string;
}
type __VLS_Props = {
    /** Dataset name; it is the panel heading and gives the section its accessible name. */
    title: string;
    /** Dataspace of the dataset, shown after `kindLabel` in the eyebrow line. */
    category: string;
    /** Destination of the "open dataset" button. */
    href: string;
    /** Short summary under the title; hidden when empty. */
    description?: string;
    /** Tags under the title, such as access mode or lifecycle. */
    tags?: DatasetTag[];
    /** Label and value pairs shown in a two-column grid, e.g. time coverage or license. */
    facts?: PreviewFact[];
    /** Distributions listed with their format and quality-rule status; the section is hidden when empty. */
    distributions?: PreviewDistribution[];
    /** Position of this dataset in the current results, 1-based; shown with `total` as "3 of 12". */
    position?: number;
    /** Size of the current results; the "position of total" counter only appears when both `position` and `total` are set. */
    total?: number;
    /** Set to false on the first result to disable the previous button; it stays enabled by default so the host decides the bounds. */
    hasPrevious?: boolean;
    /** Set to false on the last result to disable the next button; it stays enabled by default so the host decides the bounds. */
    hasNext?: boolean;
    /** Word before the category in the eyebrow line, naming the kind of record; pass a translation. */
    kindLabel?: string;
    /** Text of the previous-result button; pass a translation. */
    previousLabel?: string;
    /** Text of the next-result button; pass a translation. */
    nextLabel?: string;
    /** Text of the button that dismisses the preview; pass a translation. */
    closeLabel?: string;
    /** Text of the main call-to-action that links to `href`; pass a translation. */
    openLabel?: string;
    /** Word joining position and total in the counter ("3 of 12"); pass a translation. */
    positionOfLabel?: string;
    /** Text for a distribution without an `issue`; it states that no rule applies rather than that quality is verified. Pass a translation. */
    noQualityRuleLabel?: string;
    /** Builds the distributions heading from the number of distributions, so plurals can follow the locale. */
    distributionsLabel?: (count: number) => string;
    /** Builds the summary of distributions with an issue from their count; only called when the count is above zero. */
    issuesLabel?: (count: number) => string;
    /** Hint under the open button; pass an empty string to hide it. */
    note?: string;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    close: () => any;
    next: () => any;
    previous: () => any;
}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{
    onClose?: (() => any) | undefined;
    onNext?: (() => any) | undefined;
    onPrevious?: (() => any) | undefined;
}>, {
    closeLabel: string;
    tags: DatasetTag[];
    distributionsLabel: (count: number) => string;
    previousLabel: string;
    nextLabel: string;
    openLabel: string;
    distributions: PreviewDistribution[];
    facts: PreviewFact[];
    hasPrevious: boolean;
    hasNext: boolean;
    kindLabel: string;
    positionOfLabel: string;
    noQualityRuleLabel: string;
    issuesLabel: (count: number) => string;
    note: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

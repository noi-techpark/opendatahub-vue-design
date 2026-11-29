import { Component } from 'vue';
import { DatasetTag } from '../DatasetCard/DatasetCard.vue';
export interface DatasetRow {
    /** Stable key for the row, also sent in the `preview` and `toggle-bookmark` events. */
    id: string;
    /** Dataset name; it is the link text of the row. */
    title: string;
    /** Destination of the dataset page. */
    href: string;
    /** Short summary; only shown in the `list` variant, next to the title. */
    description?: string;
    /** Access mode, e.g. Open or Upon request. */
    access: DatasetTag;
    /** Lifecycle state; a tone draws it as a badge (deprecated, archived), none as plain text. */
    lifecycle?: {
        label: string;
        tone?: DatasetTag['tone'];
    };
    /** Number of distributions; also the denominator of the known-issue count. */
    distributionCount: number;
    /** Format names, shown joined in the table and as tags in the list. */
    formats: string[];
    /** Dataspace or category name of the dataset. */
    category: string;
    /** Icon component drawn before the category in the table and as the leading mark in the list. */
    categoryIcon?: Component;
    /** Distributions with a known issue; 0 or undefined reads as none. */
    knownIssues?: number;
    /** Pre-formatted period the data covers. */
    timeCoverage?: string;
    /** Pre-formatted last-update text. */
    updated?: string;
    /** Fills the bookmark icon; the table does not change it, so update the row on `toggle-bookmark`. */
    bookmarked?: boolean;
}
/** Texts the table draws itself: column headings and button names. */
export interface DatasetTableLabels {
    /** Heading of the title column. */
    dataset: string;
    /** Heading of the access column. */
    access: string;
    /** Heading of the distributions column; lowercased as the plural noun in the `list` variant. */
    distributions: string;
    /** Heading of the category column. */
    category: string;
    /** Heading of the known-issues column; lowercased in the "1 of 3 · known issues" phrase. */
    knownIssues: string;
    /** Heading of the time-coverage column. */
    timeCoverage: string;
    /** Heading of the lifecycle column. */
    lifecycle: string;
    /** Heading of the last-update column. */
    updated: string;
    /** Cell text when a row has no known issue. */
    none: string;
    /** Name of the preview button. */
    preview: string;
    /** Name of the preview button on the row being previewed. */
    previewing: string;
    /** Accessible name of the bookmark toggle. */
    bookmark: string;
    /** Screen-reader heading of the unlabelled actions column. */
    actions: string;
    /** Singular noun after a count of 1 in the `list` variant. */
    distribution: string;
    /** Word in "1 of 3" between known issues and distributions. */
    of: string;
}
type __VLS_Props = {
    /** Datasets to show, one row each. */
    rows: DatasetRow[];
    /** `table` has one column per field; `list` is one row per dataset with its details on a second line. */
    variant?: 'table' | 'list';
    /** `id` of the row whose preview is open; its preview button reads "previewing" and is marked pressed. */
    previewingId?: string;
    /** Accessible name of the table or list; it is not drawn visibly. */
    caption: string;
    /** Overrides for the column headings and button texts; keys left out keep their English defaults, so apps pass a full translation. */
    labels?: Partial<DatasetTableLabels>;
};
type __VLS_Slots = {
    /** Extra inline content after the metadata line of a row, such as a badge or a link; only rendered in the `list` variant. */
    extra?: (props: {
        /** The dataset the row shows. */
        row: DatasetRow;
    }) => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    preview: (id: string) => any;
    "toggle-bookmark": (id: string) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{
    onPreview?: ((id: string) => any) | undefined;
    "onToggle-bookmark"?: ((id: string) => any) | undefined;
}>, {
    variant: "table" | "list";
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

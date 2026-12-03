import { Component } from 'vue';
import { TagTone } from '../../../components/data-display/Tag/Tag.vue';
export interface DatasetTag {
    /** Tag text, such as "Open" or "Archived"; it is also the key in a list of tags, so keep it unique. */
    label: string;
    /** Colour treatment of the tag; see Tag. */
    tone: TagTone;
    /** Icon drawn before the label, such as a lock for access on request; decorative, the label carries the meaning. */
    icon?: Component;
}
type __VLS_Props = {
    /** Dataset name; it is the heading and the link that the whole card activates. */
    title: string;
    /** Destination of the dataset page. */
    href: string;
    /** Dataspace or category of the dataset, shown as a plain tag at the top left. */
    category: string;
    /** Language of the title when it differs from the page's, as a BCP 47 tag; it becomes the `lang` of the heading only, not of the card's own words. */
    titleLang?: string;
    /** Language of the description when it differs from the page's; it becomes the `lang` of the paragraph only. */
    descriptionLang?: string;
    /** Short summary below the tags; hidden when empty. */
    description?: string;
    /** Tags under the title, such as access mode or lifecycle; each label must be unique. */
    tags?: DatasetTag[];
    /** Count behind the "N distributions" line; the line is omitted when undefined, so pass 0 to show "0 distributions". */
    distributionCount?: number;
    /** Formats appended to the distribution line, e.g. "CSV", "JSON"; only shown when `distributionCount` is set. */
    distributionTypes?: string[];
    /** Draws `distributionTypes` as a row of chips under the distribution line instead of appending them to it, so each type reads as one unit. */
    typeChips?: boolean;
    /** Number of distributions with a known issue; the line is omitted when 0 or undefined. */
    knownIssues?: number;
    /** Free-form muted footer line, e.g. the update date or time coverage. */
    meta?: string;
    /** Shows a bell icon in the header for datasets the user has subscribed to. */
    following?: boolean;
    /** Heading level of the title; pick the one that continues the page outline. */
    headingLevel?: 2 | 3 | 4;
    /** Shows the preview button; turn it off where the page has no preview, and the card keeps a plain header. */
    previewable?: boolean;
    /** Shows the bookmark toggle; turn it off where the page has no bookmarks. */
    bookmarkable?: boolean;
    /** Words for the distribution line, from the count; pass a function that pluralises in the page's language. Without it the line reads "3 distributions". */
    distributionsLabel?: (count: number) => string;
    /** Words for the known-issues line, from the count; pass a function that pluralises in the page's language. Without it the line reads "2 with known issues". */
    knownIssuesLabel?: (count: number) => string;
    /** Text of the preview button when the card is not being previewed; pass a translation. */
    previewLabel?: string;
    /** The card whose preview is open: thicker border, and the Preview button turns into a label. */
    previewing?: boolean;
    /** Text of the preview button while `previewing` is set; pass a translation. */
    previewingLabel?: string;
    /** Distributions or fields that matched the search term, named so a hit on a part is explained. */
    matchIn?: string;
    /** Prefix of the `matchIn` line; pass a translation. */
    matchInLabel?: string;
    /** Accessible name of the bookmark toggle; pass a translation. */
    bookmarkLabel?: string;
    /** Accessible name of the bell icon shown while `following`; pass a translation. */
    followingLabel?: string;
};
type __VLS_Slots = {
    /** Extra footer content, such as a badge or an inline action, placed after the meta line. */
    default?: () => unknown;
};
type __VLS_ModelProps = {
    /** Whether the dataset is bookmarked; the bookmark button toggles it, so bind it with `v-model:bookmarked`. */
    'bookmarked'?: boolean;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_base: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    preview: () => any;
    "update:bookmarked": (value: boolean) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    onPreview?: (() => any) | undefined;
    "onUpdate:bookmarked"?: ((value: boolean) => any) | undefined;
}>, {
    tags: DatasetTag[];
    distributionTypes: string[];
    typeChips: boolean;
    headingLevel: 2 | 3 | 4;
    previewable: boolean;
    bookmarkable: boolean;
    distributionsLabel: (count: number) => string;
    knownIssuesLabel: (count: number) => string;
    previewLabel: string;
    previewingLabel: string;
    matchInLabel: string;
    bookmarkLabel: string;
    followingLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

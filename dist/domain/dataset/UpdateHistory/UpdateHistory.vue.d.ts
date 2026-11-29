export type HistoryKind = 'schema' | 'data' | 'licence' | 'metadata';
export interface HistoryEntry {
    /** Account that made the change, written next to the avatar. */
    author: string;
    /** One or two letters in the author's avatar. */
    initials: string;
    /** What changed, e.g. a commit-style summary; drawn in monospace in the log. */
    message: string;
    /** Pre-formatted when, e.g. "3 days ago". */
    time: string;
    /** Type of change, shown as an icon and its word in the log; defaults to `data`. */
    kind?: HistoryKind;
    /** Short identifier of the change. */
    hash?: string;
    /** Pushed by a certified provider; draws the verified badge, on the highlighted latest entry and on rows of the log. */
    verified?: boolean;
}
type __VLS_Props = {
    /** Most recent change, highlighted above the log. */
    latest: HistoryEntry;
    /** Earlier changes, listed in the order given. */
    entries: HistoryEntry[];
    /** Text of the badge on a verified entry; pass a translation. */
    verifiedLabel?: string;
    /** Screen-reader description of the log; hidden visually. */
    caption?: string;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    verifiedLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

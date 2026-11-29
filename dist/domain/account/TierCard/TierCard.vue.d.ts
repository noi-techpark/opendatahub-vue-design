export interface TierRow {
    /** Capability name in the left column; also the row's key, so keep it unique within a card. */
    label: string;
    /** `true` and `false` draw a check and a cross; a string is shown as is. */
    value: string | boolean;
    /** Text after a check, e.g. "+ SLA". */
    suffix?: string;
}
type __VLS_Props = {
    /** Name of the access level, drawn as the card heading. */
    name: string;
    /** Pricing note after the name: "free", "for a fee". */
    price?: string;
    /** Capabilities of the level as label/value pairs; keep the same labels across cards so they compare row by row. */
    rows: TierRow[];
    /** Marks the level the user has: heavier border, `aria-current`, and a badge. */
    current?: boolean;
    /** Text of the badge shown when `current`; pass a translation. */
    currentLabel?: string;
    /** Screen-reader text of a check mark, which is an icon and says nothing itself; pass a translation. */
    includedLabel?: string;
    /** Screen-reader text of a cross mark; pass a translation. */
    notIncludedLabel?: string;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    currentLabel: string;
    includedLabel: string;
    notIncludedLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

import { HighlightLanguage } from './highlight';
export interface CodeTab {
    /** Unique id of the tab, matched against the `tab` model. */
    value: string;
    /** Tab text, also the accessible name of that tab's code region; pass a translation if it is prose. */
    label: string;
    /** Source text; newlines split it into numbered lines, whitespace is preserved. */
    code: string;
    /** Colours the code in one of the `highlightLanguages`; absent, the code is plain text. */
    language?: HighlightLanguage;
}
type __VLS_Props = {
    /** Single block without tabs. */
    code?: string;
    /** Language of `code`, as `CodeTab.language`. */
    language?: HighlightLanguage;
    /** One block per tab, e.g. a response and the same call as cURL. */
    tabs?: CodeTab[];
    /** Accessible name of the code region, or of the tab list when there are tabs. */
    label: string;
    /** Numbers each line in a non-selectable gutter, so copied text stays clean. */
    lineNumbers?: boolean;
    /** Keeps `label` for assistive tech only, when a heading next to the panel already names it. */
    hideLabel?: boolean;
    /** Text aligned to the end of the tab bar, e.g. `200 OK · 142 ms`. */
    status?: string;
    /** Shows a copy button that copies the code of the visible block only. */
    copyable?: boolean;
    /** Text of the copy button, or with `copyIconOnly` the name and tooltip of the icon button; apps pass a translation. */
    copyLabel?: string;
    /** Draws the copy button as the icon alone (see `CopyButton`'s `iconOnly`), so it sits in the tab bar without weight. */
    copyIconOnly?: boolean;
    /** Text the copy button shows briefly after a successful copy; pass a translation. */
    copiedLabel?: string;
    /** Text the copy button shows briefly when the clipboard refused the code; pass a translation. */
    copyFailedLabel?: string;
};
type __VLS_ModelProps = {
    /** `value` of the active tab; falls back to the first tab when unset or unknown. Ignored without `tabs`. */
    'tab'?: string;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_export: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:tab": (value: string | undefined) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:tab"?: ((value: string | undefined) => any) | undefined;
}>, {
    copiedLabel: string;
    copyLabel: string;
    copyFailedLabel: string;
    lineNumbers: boolean;
    copyable: boolean;
    copyIconOnly: boolean;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

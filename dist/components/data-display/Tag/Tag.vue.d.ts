export type TagTone = 'success' | 'warning' | 'danger' | 'outline' | 'dark' | 'muted' | 'plain';
type __VLS_Props = {
    /** Meaning carried by colour: `success`, `warning` and `danger` for status, `dark` to stress, `plain` for bare uppercase text without a box. */
    tone?: TagTone;
};
type __VLS_Slots = {
    /** Short text of the tag; it is uppercased, so keep it to a word or two. An icon (an `svg`) before the text is sized to the line and kept apart from it by the tag itself, so a tag with an icon is as tall and sits as level as one without. */
    default?: () => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    tone: TagTone;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

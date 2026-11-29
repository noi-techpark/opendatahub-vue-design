type __VLS_Props = {
    /** Text of the trailing action; the action is only rendered when this is set, so apps pass a translation. */
    actionLabel?: string;
    /** Makes the action a link to this destination instead of a button. */
    actionHref?: string;
    /** A title switches to a stacked layout: title, body and action each on their own line. */
    title?: string;
    /** Background shade; `sunken` is the darker one, for notices placed on a muted surface. */
    tone?: 'muted' | 'sunken';
};
type __VLS_Slots = {
    /** Notice text; the action follows it inline unless a `title` is set. */
    default?: () => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    action: () => any;
}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{
    onAction?: (() => any) | undefined;
}>, {
    tone: "muted" | "sunken";
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

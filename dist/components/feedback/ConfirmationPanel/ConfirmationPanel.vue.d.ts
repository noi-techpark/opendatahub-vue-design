type __VLS_Props = {
    /** Result heading, e.g. what was just completed. */
    title: string;
    /** `card`: bordered result with the icon beside the title. `plain`: icon stacked above, no frame. */
    variant?: 'card' | 'plain';
    /** Small uppercase label above the panel, such as the step or flow name. */
    eyebrow?: string;
};
type __VLS_Slots = {
    /** Replaces the green check; in the `plain` variant the icon area is omitted unless this is provided. */
    icon?: () => unknown;
    /** Explanatory text under the title, such as next steps. */
    default?: () => unknown;
    /** Row of buttons or links for what to do next; omitted when empty. */
    actions?: () => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    variant: "plain" | "card";
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

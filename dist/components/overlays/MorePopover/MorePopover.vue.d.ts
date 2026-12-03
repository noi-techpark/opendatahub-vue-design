type __VLS_Props = {
    /** What the count stands for, such as "All providers": the button's name is its visible text followed by this ("+2 All providers"), so the visible text is part of the name, and the popover carries it. Pass a translation. */
    label: string;
    /** Side of the button the popover lines up with; it moves by itself when that would put it off the screen. */
    align?: 'start' | 'center' | 'end';
};
type __VLS_Slots = {
    /** What the button shows, such as `+2`. */
    default?: () => unknown;
    /** The full list the count stands for; plain text or a list, no controls. */
    content?: () => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    align: "end" | "start" | "center";
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

type __VLS_Props = {
    /** Accessible name of the help button, such as "About the field notation"; it has no visible text. The popover carries it too. */
    label: string;
    /** Side of the button the popover lines up with; it moves by itself when that would put it off the screen. */
    align?: 'start' | 'center' | 'end';
};
type __VLS_Slots = {
    /** Explanation drawn in the popover: a sentence or two of text, no controls. */
    default?: () => unknown;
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

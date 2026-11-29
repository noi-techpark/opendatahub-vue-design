export interface ReorderItem {
    id: string;
    label: string;
    /** Second line under the label, such as the size or a warning. */
    description?: string;
}
type __VLS_Props = {
    /** Rows in their current order; the parent reorders them when `move` fires. */
    items: ReorderItem[];
    /** Accessible name of the list. */
    label: string;
    /** Label of a row's move up button; `{label}` is replaced. */
    moveUpLabel?: string;
    /** Label of a row's move down button; `{label}` is replaced. */
    moveDownLabel?: string;
    /** Read out after a move; `{label}`, `{position}` and `{total}` are replaced. */
    movedText?: string;
};
type __VLS_Slots = {
    /** Controls after the move buttons of one row, such as a size choice or remove. */
    actions?: (props: {
        item: ReorderItem;
        index: number;
    }) => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    move: (id: string, to: number) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{
    onMove?: ((id: string, to: number) => any) | undefined;
}>, {
    moveUpLabel: string;
    moveDownLabel: string;
    movedText: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

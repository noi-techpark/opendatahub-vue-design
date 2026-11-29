type __VLS_Props = {
    /** Name of the widget; the frame's heading and the base of the control labels. */
    title: string;
    /**
     * `card` is the bordered tile with a title bar. `plain` draws the widget's own content with no
     * border and no title bar, for headings and text that lay the dashboard out; while editing it
     * gets the dashed outline and its controls float over the top right corner, so the content does
     * not move.
     */
    variant?: 'card' | 'plain';
    /** Shows the edit chrome: outline, handle, configure and remove. The body is not interactive while editing. */
    editing?: boolean;
    /** Hides the configure button for widgets that have no options. */
    configurable?: boolean;
    /** Whether the widget may be resized from the keyboard; a fixed-size widget only moves. */
    resizable?: boolean;
    /** Label of the keyboard handle; `{title}` is replaced. */
    handleLabel?: string;
    /** Label of the configure button; `{title}` is replaced. */
    configureLabel?: string;
    /** Label of the remove button; `{title}` is replaced. */
    removeLabel?: string;
    /** Text read out when the handle is picked up. */
    pickedUpText?: string;
    /** Text read out when the handle is dropped. */
    droppedText?: string;
    /** Position text read out after every keyboard move or resize, set by the parent, which knows the grid. */
    announcement?: string;
};
type __VLS_Slots = {
    /** The widget. */
    default?: () => unknown;
    /** Extra buttons in the title bar outside edit mode, such as a refresh or an open-in-tool link. */
    actions?: () => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    remove: () => any;
    resize: (dw: number, dh: number) => any;
    move: (dx: number, dy: number) => any;
    configure: () => any;
}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{
    onRemove?: (() => any) | undefined;
    onResize?: ((dw: number, dh: number) => any) | undefined;
    onMove?: ((dx: number, dy: number) => any) | undefined;
    onConfigure?: (() => any) | undefined;
}>, {
    variant: "plain" | "card";
    removeLabel: string;
    configurable: boolean;
    resizable: boolean;
    handleLabel: string;
    configureLabel: string;
    pickedUpText: string;
    droppedText: string;
    announcement: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

export interface AccordionItem {
    /** Identifier written to the model; it is also the name of the slot holding this item's content. */
    value: string;
    /** Trigger text; it names the button and, with `headingLevel`, the heading. */
    label: string;
    /** Muted text after the label, such as a count or a date; read as part of the trigger's name. */
    meta?: string;
    /** Shows the item but keeps it from opening or closing. */
    disabled?: boolean;
}
type __VLS_Props = {
    /** Items in order; each one needs a slot named after its `value` for its content. */
    items: AccordionItem[];
    /** `single` keeps at most one item open; `multiple` lets any number stay open. */
    type?: 'single' | 'multiple';
    /** With `type="single"`, lets the open item be closed so that none is open. `multiple` always allows it. */
    collapsible?: boolean;
    /** `bordered` stacks full-width items between rules (an FAQ, an "Advanced" section); `inline` is a small text toggle that sits in a row of other content. */
    variant?: 'bordered' | 'inline';
    /** Wraps each trigger in a heading of this level, for items that belong to the page outline; without it the trigger is a plain button. */
    headingLevel?: 2 | 3 | 4 | 5 | 6;
};
type __VLS_Slots = {
    /** Content of the item whose `value` equals the slot name; it stays in the document while closed, hidden until found, so the browser's find-in-page reaches it. */
    [itemValue: string]: () => unknown;
};
type __VLS_ModelProps = {
    /** Open item: its `value` (`undefined` when none) with `type="single"`, the array of open values with `type="multiple"`. */
    modelValue?: string | string[];
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_base: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:modelValue": (value: string | string[] | undefined) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:modelValue"?: ((value: string | string[] | undefined) => any) | undefined;
}>, {
    type: "multiple" | "single";
    variant: "inline" | "bordered";
    collapsible: boolean;
    headingLevel: 2 | 3 | 4 | 5 | 6;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

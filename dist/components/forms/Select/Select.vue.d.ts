import { Component } from 'vue';
import { SelectOption } from './option';
type __VLS_Props = {
    /** Accessible name, rendered as a screen-reader-only label; use `FormField` when a visible one is needed. */
    label: string;
    /** Entries of the dropdown, in display order; the model holds the `value` of the selected one. */
    options: SelectOption[];
    /** Visible text before the value ("Sort:"); `label` stays the accessible name. */
    prefix?: string;
    /** Icon drawn before the value, such as a globe for a language choice. */
    icon?: Component;
    /** `lg` matches the height of large text inputs and buttons, for use beside them in a search row. */
    size?: 'md' | 'lg';
    /** Stretches the control to the full width of its container instead of fitting its content. */
    block?: boolean;
    /** Draws the error border and sets `aria-invalid`; pair it with a `FormField` error message. */
    invalid?: boolean;
    /** Where the open list is attached: a selector or an element. By default the modal `<dialog>` that holds the control, which is the only place a list can be seen and used above it, else the page body. */
    to?: string | HTMLElement;
    /** Makes the control a text field: typing narrows the list to the options whose `label` or `description` contains the text, ignoring case and accents. Touch screens get the designed list too, since the native picker cannot search. */
    searchable?: boolean;
    /** With `searchable`, text that is no option's label written exactly alike (case and accents count) can be kept: Enter on the first row or leaving the field makes it the model value, and emptying the field clears it. */
    allowCustom?: boolean;
    /** Shown in the list of a `searchable` select when no option matches what was typed. */
    emptyText?: string;
    /** First row of an `allowCustom` list while the typed text matches no option exactly; `{text}` is replaced by that text. */
    customLabel?: string;
    /** Last row of a `searchable` list that shows only the first 100 matches; `{count}` is the number left out. */
    moreLabel?: string;
    /** Shows a button that empties the model (`undefined`) while it holds a value, such as for a filter. */
    clearable?: boolean;
    /** Accessible name and tooltip of the clear button. */
    clearLabel?: string;
};
type __VLS_ModelProps = {
    /** `value` of the chosen option, or the typed text with `allowCustom`; while it matches no option the select shows blank until the user picks one. */
    modelValue?: string;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_export: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    search: (text: string) => any;
    "update:modelValue": (value: string | undefined) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    onSearch?: ((text: string) => any) | undefined;
    "onUpdate:modelValue"?: ((value: string | undefined) => any) | undefined;
}>, {
    size: "md" | "lg";
    emptyText: string;
    customLabel: string;
    moreLabel: string;
    clearLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

import { Component } from 'vue';
export interface SelectOption {
    /** Identifier written to the model when the option is chosen. */
    value: string;
    /** Visible text of the option. */
    label: string;
    /** Shows the option but makes it unselectable. */
    disabled?: boolean;
    /** Shorter text for the closed control, such as a language code; the list and screen readers keep `label`. */
    short?: string;
}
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
};
type __VLS_ModelProps = {
    /** `value` of the chosen option; while it matches no option the select shows blank until the user picks one. */
    modelValue?: string;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_export: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:modelValue": (value: string | undefined) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:modelValue"?: ((value: string | undefined) => any) | undefined;
}>, {
    size: "md" | "lg";
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

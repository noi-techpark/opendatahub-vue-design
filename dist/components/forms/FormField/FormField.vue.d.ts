type __VLS_Props = {
    /** Visible caption wired to the control through its slot bindings; with `group` it becomes the fieldset legend. */
    label: string;
    /** Helper text under the control, referenced by the control's `aria-describedby`. */
    hint?: string;
    /** Validation message under the control; presence also flags the control as invalid and is announced as an alert. */
    error?: string;
    /** Appends the `optionalLabel` marker next to the label, for fields that may be left empty. */
    optional?: boolean;
    /** Marker text shown next to the label when `optional` is set; pass a translation. */
    optionalLabel?: string;
    /** Renders a fieldset with the label as legend, for radio and checkbox groups. */
    group?: boolean;
};
type __VLS_Slots = {
    /** The control. Bind the slot props onto the input element (`v-bind`) so label, hint and error are linked to it. */
    default?: (props: {
        /** Id the label points at; set it as the control's `id`. */
        id: string;
        /** Space-separated ids of the hint and error paragraphs, or undefined when neither is shown. */
        'aria-describedby': string | undefined;
        /** True while `error` is set, otherwise undefined so the attribute is omitted. */
        'aria-invalid': true | undefined;
        /** Id of the label element; useful for groups whose controls are not a single labelable input. */
        'aria-labelledby': string;
    }) => unknown;
    /** Sits opposite the label, e.g. a "Forgot password?" link. */
    action?: () => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    optionalLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

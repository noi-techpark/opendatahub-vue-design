type __VLS_Props = {
    /** Accessible name of the field, such as "Start time"; draw a visible label beside it or use `FormField`. */
    label: string;
    /** Accessible name of the hour part, read with its value. */
    hourLabel?: string;
    /** Accessible name of the minute part, read with its value. */
    minuteLabel?: string;
    /** Draws the error border and sets `aria-invalid` on both parts. */
    invalid?: boolean;
    /** Removes the field from the tab order and dims it. */
    disabled?: boolean;
};
type __VLS_ModelProps = {
    /** The time as `HH:mm` on a 24-hour clock, with no date and no time zone; empty until both parts are set. */
    modelValue?: string;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_export: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:modelValue": (value: string) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:modelValue"?: ((value: string) => any) | undefined;
}>, {
    hourLabel: string;
    minuteLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

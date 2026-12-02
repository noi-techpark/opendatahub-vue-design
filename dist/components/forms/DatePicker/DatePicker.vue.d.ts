type __VLS_Props = {
    /** Name of the field, read before its value. */
    label?: string;
    /** Text of the field while there is no date. */
    placeholder?: string;
    /** Adds a time, typed as `HH:mm`; the date is then applied with Apply. Without a time, picking a day applies it. */
    withTime?: boolean;
    /** Earliest day that can be picked; its time is ignored. */
    min?: Date;
    /** Latest day that can be picked; its time is ignored. */
    max?: Date;
    /** Days that cannot be picked, besides those outside `min` and `max`; called with the start of the local day. */
    isDateDisabled?: (day: Date) => boolean;
    /** BCP 47 locale of the month and weekday names and the field's text; the browser's when unset. */
    locale?: string;
    /** First day of the week, `0` for Sunday to `6` for Saturday; the locale's when unset (Monday for `it` and `de`). */
    weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
    /** Accessible name of the dialog and the title of the phone sheet. */
    dialogLabel?: string;
    /** Label of the time. */
    timeLabel?: string;
    /** Accessible name of the hour part of the time. */
    hourLabel?: string;
    /** Accessible name of the minute part of the time. */
    minuteLabel?: string;
    /** Label of the button that applies the date when there is a time. */
    applyLabel?: string;
    /** Label of the button that closes the picker without changing the date. */
    cancelLabel?: string;
    /** Accessible name of the phone sheet's close button. */
    closeLabel?: string;
    /** Accessible name of the button that shows the previous month. */
    previousLabel?: string;
    /** Accessible name of the button that shows the next month. */
    nextLabel?: string;
    /** Disables the field. */
    disabled?: boolean;
};
type __VLS_ModelProps = {
    /** The applied date in local time: the start of the day without a time. */
    modelValue?: Date | undefined;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_export: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:modelValue": (value: Date | undefined) => any;
    cancel: () => any;
    apply: (date: Date) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:modelValue"?: ((value: Date | undefined) => any) | undefined;
    onCancel?: (() => any) | undefined;
    onApply?: ((date: Date) => any) | undefined;
}>, {
    label: string;
    placeholder: string;
    closeLabel: string;
    applyLabel: string;
    previousLabel: string;
    nextLabel: string;
    dialogLabel: string;
    hourLabel: string;
    minuteLabel: string;
    cancelLabel: string;
    timeLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

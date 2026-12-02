export interface DateRange {
    /** First instant of the range. */
    from: Date;
    /** Last instant of the range: the end time, or 23:59:59.999 of the last day without times. */
    to: Date;
}
export interface DateRangePreset {
    /** Identifier of the preset, stable across translations; `v-model:preset` holds it while the preset is applied. */
    id: string;
    /** Text of the chip; a user-facing string, pass a translation. */
    label: string;
    /** The range the preset stands for at the moment it is picked. */
    range: (now: Date) => DateRange;
}
type __VLS_Props = {
    /** Name of the field, read before its value. */
    label?: string;
    /** Text of the field while there is no range. */
    placeholder?: string;
    /** Quick ranges shown as chips beside the calendar; picking one applies it and closes the picker. */
    presets?: DateRangePreset[];
    /** Adds a start and an end time, typed as `HH:mm`; the range is then applied with Apply. Without times, picking the last day applies it. */
    withTime?: boolean;
    /** Earliest day that can be picked; its time is ignored. */
    min?: Date;
    /** Latest day that can be picked; its time is ignored. */
    max?: Date;
    /** Days that cannot be picked, besides those outside `min` and `max`; called with the start of the local day. */
    isDateDisabled?: (day: Date) => boolean;
    /** Longest range in days. Once the start is picked, days that would make the range longer are disabled, and with times Apply stays disabled while the range is longer than this many 24-hour days. */
    maxSpanDays?: number;
    /** BCP 47 locale of the month and weekday names and the field's text; the browser's when unset. */
    locale?: string;
    /** First day of the week, `0` for Sunday to `6` for Saturday; the locale's when unset (Monday for `it` and `de`). */
    weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
    /** Short text under the calendar, such as the rule behind `maxSpanDays`. */
    hint?: string;
    /** Accessible name of the dialog and the title of the phone sheet. */
    dialogLabel?: string;
    /** Accessible name of the group of preset chips. */
    presetsLabel?: string;
    /** Label of the start time. */
    startLabel?: string;
    /** Label of the end time. */
    endLabel?: string;
    /** Accessible name of the hour part of the times. */
    hourLabel?: string;
    /** Accessible name of the minute part of the times. */
    minuteLabel?: string;
    /** Label of the button that applies the range when there are times. */
    applyLabel?: string;
    /** Label of the button that closes the picker without changing the range. */
    cancelLabel?: string;
    /** Accessible name of the phone sheet's close button. */
    closeLabel?: string;
    /** Accessible name of the button that shows the previous month. */
    previousLabel?: string;
    /** Accessible name of the button that shows the next month. */
    nextLabel?: string;
    /** Shown while the end is not after the start. */
    invalidLabel?: string;
    /** Shown while the range is longer than `maxSpanDays`. */
    tooLongLabel?: string;
    /** Disables the field. */
    disabled?: boolean;
};
type __VLS_ModelProps = {
    /** The applied range, in local time. */
    modelValue?: DateRange | undefined;
    /** `id` of the applied preset, `undefined` once a range is picked in the calendar. */
    'preset'?: string | undefined;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_export: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:modelValue": (value: DateRange | undefined) => any;
    cancel: () => any;
    apply: (change: {
        range: DateRange;
        preset: string | undefined;
    }) => any;
    "update:preset": (value: string | undefined) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:modelValue"?: ((value: DateRange | undefined) => any) | undefined;
    onCancel?: (() => any) | undefined;
    onApply?: ((change: {
        range: DateRange;
        preset: string | undefined;
    }) => any) | undefined;
    "onUpdate:preset"?: ((value: string | undefined) => any) | undefined;
}>, {
    label: string;
    placeholder: string;
    closeLabel: string;
    applyLabel: string;
    previousLabel: string;
    nextLabel: string;
    startLabel: string;
    endLabel: string;
    dialogLabel: string;
    hourLabel: string;
    minuteLabel: string;
    presets: DateRangePreset[];
    presetsLabel: string;
    cancelLabel: string;
    invalidLabel: string;
    tooLongLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

export interface DateRangeValue {
    /** First day of the range, ISO `YYYY-MM-DD`. */
    start: string;
    /** Last day of the range, inclusive, ISO `YYYY-MM-DD`. */
    end: string;
}
export interface DateRangePreset {
    /** Identifier of the preset, stable across translations. */
    id: string;
    /** Visible text of the segment; a user-facing string, pass a translation. */
    label: string;
    /** Length in days, counting the last day: `7` is the last seven days. Use `days` or `months`, not both. */
    days?: number;
    /** Length in calendar months, counting back from the last day. */
    months?: number;
}
type __VLS_Props = {
    /** Accessible name of the whole control. */
    label?: string;
    /** Quick ranges ending on `max` (today when unset), shown as segments before the custom picker; pass `[]` for the picker alone. */
    presets?: DateRangePreset[];
    /** Earliest day that can be picked, ISO `YYYY-MM-DD`; presets reaching further back are cut to it. */
    min?: string;
    /** Latest day that can be picked, ISO `YYYY-MM-DD`; also the last day of the presets. */
    max?: string;
    /** BCP 47 locale for month and weekday names and the range text; the browser's when unset. */
    locale?: string;
    /** First day of the week, `0` for Sunday to `6` for Saturday. */
    weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
    /** Text of the trigger while the range is one of the presets; once a custom range is saved the trigger shows its dates instead. */
    customLabel?: string;
    /** Accessible name of the calendar dialog. */
    calendarLabel?: string;
    /** Label of the button that discards the draft and closes the calendar. */
    cancelLabel?: string;
    /** Label of the button that applies the picked range; disabled until both ends are picked. */
    saveLabel?: string;
    /** Accessible name of the button that shows the previous month. */
    previousLabel?: string;
    /** Accessible name of the button that shows the next month. */
    nextLabel?: string;
    /** Disables the presets and the picker. */
    disabled?: boolean;
};
type __VLS_ModelProps = {
    /** The applied range as ISO dates; presets and Save write it, the calendar edits a draft until then. */
    modelValue?: DateRangeValue | undefined;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_export: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:modelValue": (value: DateRangeValue | undefined) => any;
    cancel: () => any;
    save: (range: DateRangeValue) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:modelValue"?: ((value: DateRangeValue | undefined) => any) | undefined;
    onCancel?: (() => any) | undefined;
    onSave?: ((range: DateRangeValue) => any) | undefined;
}>, {
    label: string;
    previousLabel: string;
    nextLabel: string;
    saveLabel: string;
    presets: DateRangePreset[];
    weekStartsOn: 0 | 1 | 2 | 3 | 4 | 5 | 6;
    customLabel: string;
    calendarLabel: string;
    cancelLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

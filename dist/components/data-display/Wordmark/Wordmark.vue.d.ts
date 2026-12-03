type __VLS_Props = {
    /** The name, one entry per stacked line ("Data", "Browser"); a one-word name is a single entry. */
    lines: string[];
    /** The box is at least this many lines tall, its text centred, so names of different length line up. */
    minLines?: number;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    minLines: number;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

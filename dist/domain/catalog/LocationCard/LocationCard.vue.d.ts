type __VLS_Props = {
    /** Name of the place, shown as the card heading. */
    title: string;
    /** Letter in the circle, naming the kind of place. */
    initial: string;
    /** Municipality and size, e.g. "Bolzano - Bozen · 540 spaces". */
    meta?: string;
    /** Name of the organisation or dataset the place comes from; the attribution line is hidden when empty. */
    source?: string;
    /** Turns `source` into a link; ignored when `source` is empty. */
    sourceHref?: string;
    /** Prefix before the source name, e.g. "From"; pass a translation. */
    sourceLabel?: string;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

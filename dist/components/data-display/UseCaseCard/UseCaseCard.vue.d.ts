type __VLS_Props = {
    /** Category line above the title, shown uppercase. */
    eyebrow: string;
    /** Name of the use case, drawn as the card heading. */
    title: string;
    /** Supporting paragraph under the title. */
    description?: string;
    /** Destination of the card; the link label is stretched over the whole card, so the card is one click target. */
    href: string;
    /** Call to action beside the arrow, e.g. "See the example"; also the link's accessible name. */
    linkLabel: string;
    /** Opens in a new tab, for a target outside the platform. */
    external?: boolean;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

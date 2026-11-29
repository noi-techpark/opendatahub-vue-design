type __VLS_Props = {
    /** Name of the product; it is the card's only link, stretched over the whole card. */
    title: string;
    /** Destination of the card; routed through the app's link component when internal. */
    href: string;
    /** Short pitch under the title. */
    description?: string;
    /** Label of the placeholder shown until a preview image is given, e.g. "Web component". */
    mediaLabel?: string;
    /** Rating with its count, e.g. "4.5 (36 reviews)". */
    rating?: string;
    /** Usage figure shown beside the rating, e.g. "1.2k installs". */
    usage?: string;
    /** Opens the link in a new tab, for products hosted outside the platform. */
    external?: boolean;
};
type __VLS_Slots = {
    /** Preview image or illustration filling the top band; replaces the `mediaLabel` placeholder. */
    media?: () => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

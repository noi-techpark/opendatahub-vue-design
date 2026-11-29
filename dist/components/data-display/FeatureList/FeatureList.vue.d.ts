export interface FeatureItem {
    /** Short heading of the feature, drawn as an `h3`; also the list key. */
    title: string;
    /** One or two sentences under the title, capped at a readable line length. */
    description: string;
}
type __VLS_Props = {
    /** Up to four items fit one row on large screens; titles must be unique because they key the list. */
    items: FeatureItem[];
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

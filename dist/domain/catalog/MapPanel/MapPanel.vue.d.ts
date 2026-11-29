export interface MapArea {
    /** Value stored in `selected` when the bubble is chosen. */
    id: string;
    /** Place name drawn beside the bubble and used in its accessible name. */
    label: string;
    /** Number shown in the bubble; the bubble's size scales with it relative to the largest area. */
    count: number;
    /** Horizontal centre of the bubble, as a percentage of the map's width. */
    x: number;
    /** Vertical centre of the bubble, as a percentage of the map's height. */
    y: number;
}
type __VLS_Props = {
    /** Bubbles to place on the map, each at its own x and y percentage. */
    areas: MapArea[];
    /** Accessible name of the map group, also drawn bottom right as the "no tiles" marker; pass a translation. */
    placeholderLabel?: string;
    /** Note under the map, e.g. a source or legend; hidden when empty. */
    caption?: string;
    /** Noun for what a bubble counts, read after the number in each bubble's accessible name ("Bolzano: 12 locations"); pass a translation. */
    areaLabel?: string;
};
type __VLS_ModelProps = {
    /** Id of the selected area; clicking it again clears the selection. */
    'selected'?: string | undefined;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_export: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:selected": (value: string | undefined) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:selected"?: ((value: string | undefined) => any) | undefined;
}>, {
    placeholderLabel: string;
    areaLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

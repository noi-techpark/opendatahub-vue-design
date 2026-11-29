import { MapLayerSpec } from '../../../utils/maps/contract';
import { LayerFilter } from '../../../utils/maps/layerFilters';
export interface MapLayerFiltersLabels {
    /** Heading of the panel and text of the button that opens and closes it. */
    title: string;
    /** Added to the heading while filters are set; `{count}` is the number of attributes filtered. */
    active: string;
    /** Segment of a yes/no attribute that keeps every feature. */
    all: string;
    /** Segment that keeps the features where the attribute is true. */
    yes: string;
    /** Segment that keeps the features where the attribute is false. */
    no: string;
    /** Accessible name and placeholder of an attribute's search field; `{name}` is replaced. */
    search: string;
    /** Shown when the search matches no value. */
    noMatches: string;
    /** Under an attribute that not every layer has; `{layers}` is the list of those that have it. */
    onlyFor: string;
    /** Under a list the server cut short; `{count}` is the number of features with values not listed. */
    other: string;
    /** Text of the button that clears every filter. */
    clear: string;
    /** Shown while the filters load. */
    loading: string;
    /** Shown when the filters of a layer could not be loaded; its tiles are shown unfiltered. */
    failed: string;
    /** Badge on the panel's button while filters could not be loaded. */
    failedBadge: string;
    /** Text of the button that loads the filters that failed again. */
    retry: string;
    /** Shown when no more values can be chosen, because the filter would grow past what a tile URL takes. */
    tooMany: string;
}
type __VLS_Props = {
    /** The map's layers; the component reads the filters of the `tiles` sources of those that are on and ignores the others. */
    layers: readonly MapLayerSpec[];
    /** Ids of the layers that are on, as `MapView`'s `visible`; absent, every layer is on. A merged layer counts only the children that are on. */
    visible?: readonly string[];
    /** Names to show for attributes, by attribute name; an attribute without one shows its own name. */
    names?: Record<string, string>;
    /** The panel's own strings, over the English defaults; `{…}` placeholders are filled in. */
    labels?: Partial<MapLayerFiltersLabels>;
    /** Locale of the counts, as `Intl.NumberFormat` takes it; absent, the browser's. */
    locale?: string;
    /** Starts with the panel open. */
    open?: boolean;
    /** Search field from this many values of an attribute. */
    searchFrom?: number;
};
type __VLS_ModelProps = {
    /** The values chosen per attribute, over every layer: what the URL holds (`layerFilter` of the url-state). Names no layer on declares are kept, for when it is on again. */
    modelValue?: LayerFilter;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_export: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:modelValue": (value: LayerFilter) => any;
    apply: (filters: Record<string, LayerFilter>, pending: string[]) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:modelValue"?: ((value: LayerFilter) => any) | undefined;
    onApply?: ((filters: Record<string, LayerFilter>, pending: string[]) => any) | undefined;
}>, {
    open: boolean;
    labels: Partial<MapLayerFiltersLabels>;
    locale: string;
    visible: readonly string[];
    names: Record<string, string>;
    searchFrom: number;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;

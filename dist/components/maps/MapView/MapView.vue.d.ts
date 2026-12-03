import { Map as MapLibreMap } from 'maplibre-gl';
import { AttributionOption } from '../../../utils/maps/attribution';
import { MapClearEvent, MapClusterEvent, MapClustering, MapErrorEvent, MapFeatureStyle, MapGroupEvent, MapGrouping, MapHoverEvent, MapInView, MapLayerFeature, MapLayerSpec, MapMarker, MapSelectEvent, MapStateEvent, MapFeatureInput } from '../../../utils/maps/contract';
import { Bbox, MapShapeGeometry, Position } from '../../../utils/maps/types';
import { DetailField } from './MapDefaultDetail.vue';
export interface MapPoint {
    /** Stable identifier; it is the value of `selected` and what the list and the pins share. */
    id: string;
    /** Longitude in degrees (WGS 84). For a place chosen from a tile cluster's list, which comes without coordinates, the cluster's. */
    lng: number;
    /** Latitude in degrees (WGS 84). */
    lat: number;
    /** Name of the place: its entry in the list and the keyboard's announcement, and the chip shown beside the selected pin. */
    label: string;
    /** One or two characters in the pin's disc that name the kind of place ("P" for parking); the disc stays empty without it. */
    initial?: string;
    /** Kind of place, such as a dataset id. It sets the disc colour, the same way for the same kind on every map; places without one share the neutral `map-pin` token. While a place is selected, pins of other kinds turn grey. */
    kind?: string;
    /** Greys the pin out regardless of the selection, for places that are present but out of focus. */
    dimmed?: boolean;
    /** Attributes of the record, set only on places that come from `tiles`: the tile feature's own properties, with the JSON in `data` merged in. */
    properties?: Record<string, unknown>;
}
export interface MapShape {
    /** Stable identifier; it is the value of `selected`. Shapes and points share one id space. */
    id: string;
    /** Name of the line or area: its entry in the list and the keyboard's announcement. */
    label: string;
    /** GeoJSON geometry in WGS 84. For a shape chosen from `tiles`, the geometry as drawn in the tile, which may be cut at the tile's edge. */
    geometry: MapShapeGeometry;
    /** Kind of place; it sets the colour as for a point, and shapes of other kinds turn grey while a place is selected. A shape has no pin, so it has no `initial`. */
    kind?: string;
    /** Greys the shape out regardless of the selection. */
    dimmed?: boolean;
    /** Attributes of the record, set only on shapes that come from `tiles`. */
    properties?: Record<string, unknown>;
}
/** A place on the map: a point (`lng`, `lat`) or a shape (`geometry`). */
export type MapFeature = MapPoint | MapShape;
export interface MapTileSource {
    /** URL template of the vector tiles with `{z}`, `{x}` and `{y}`, for example `https://geo.api.opendatahub.com/api/tiles/odhactivitypoi/{z}/{x}/{y}.pbf`. Needs CORS for the page. */
    url: string;
    /** Names of the source layers to draw; each holds points, lines or areas. */
    layers: string[];
    /** Lowest zoom the server has tiles for. */
    minzoom?: number;
    /** Highest zoom the server has tiles for; above it the last level is enlarged. */
    maxzoom?: number;
    /** Kind of every place of the source: it sets the colour of its pins and shapes and takes part in the greying of other kinds, as `MapPoint.kind`. */
    kind?: string;
    /** Letter in the disc of the source's pins, as `MapPoint.initial`. */
    initial?: string;
    /** Property that holds a record's id; features without one cannot be selected. Defaults to `id`. */
    idProperty?: string;
    /** Property that holds a record's name, tried before `title`, `name` and `Shortname`; a bare `data` string counts as `name`. */
    labelProperty?: string;
    /** Server-side clustering, sent as `clusterradius` and `clustermaxzoom` (defaults: the radius at which pins do not overlap, 103, and 16) unless the URL has them; `false` sends `enableclustering=false`. Left out, the defaults are sent. The older geo-api tile endpoint ignores the radius, so its clusters can overlap. */
    clustering?: {
        radius?: number;
        maxZoom?: number;
    } | false;
}
export interface MapKindStyle {
    /** Colour of the kind's pin discs, lines and areas: the name of a colour token (`map-kind-1` to `map-kind-8` are made for it) or any CSS colour. Left out, the hue comes from a hash of the kind, as in the databrowser. Pick colours of similar lightness that pass 3:1 against white and carry the ink letter, as the kind tokens do. */
    color?: string;
    /** Name of the kind in the key to the pins that `MapView` draws when `kinds` is given and the `legend` slot is not. */
    label?: string;
    /** Letter in the disc of places of this kind that have no `initial` of their own. */
    initial?: string;
}
/** Colour, name and letter per `kind`, keyed by the kind's string. */
export type MapKinds = Record<string, MapKindStyle>;
export interface MapViewLabels {
    /** Accessible name of the map region. */
    map: string;
    /** Text of the button that opens the list of the features in view, which is the screen-reader and keyboard alternative to the pins and works without WebGL. */
    list: string;
    /** Name of a cluster, in the keyboard's announcement, the list and the cluster panel's heading; `{count}` is replaced by the number of places it holds. */
    cluster: string;
    /** Name of the button that closes the detail panel. */
    close: string;
    /** Shown while the map loads. */
    loading: string;
    /** Shown when the map cannot start (no WebGL, style unreachable); the list of places keeps working. */
    loadError: string;
    /** Read once when the pins take focus, to explain the arrow keys. */
    keyboard: string;
    /** Accessible name and placeholder of the search field in the list. */
    search: string;
    /** Count line of the list when it shows what is in view; `{shown}` and `{total}` are replaced. */
    inView: string;
    /** Count line of the list when it shows search results; `{shown}` and `{total}` are replaced. */
    matches: string;
    /** Shown in the list when nothing is in view. */
    noneInView: string;
    /** Shown in the list when nothing matches the search. */
    noMatches: string;
    /** Text of the button in a cluster's panel that zooms in until the cluster splits. */
    zoomIn: string;
    /** Text of the button that returns from a place chosen from a cluster to the cluster's list. */
    back: string;
    /** Text of the button that loads more of a cluster's places. */
    showMore: string;
    /** Shown under a tile cluster's list when the server sent only some of its places. */
    clusterPartial: string;
    /** Announced politely when a place is chosen; `{label}` is replaced by its name. */
    chosen: string;
    /** Line under the list when places sit in clusters the server drew; `{count}` is replaced. */
    inClusters: string;
    /** Shown when no layer is switched on. */
    nothingOn: string;
    /** Shown when a drawn or given area holds no places. */
    noneInArea: string;
    /** Shown in the details of a live place its feed no longer reports. */
    noLongerReported: string;
    /** Row of the list and name of the group panel for places that belong together; `{count}` is replaced. */
    groupHere: string;
    /** Announced politely after a click on a cluster zoomed to its places; `{count}` is replaced. */
    zoomed: string;
    /** Shown once while tile layers start at a zoom level the map has not reached; `{layers}` is replaced by their titles as one phrase ("Routes and Stops"). */
    zoomToLayers: string;
    /** The last item of that phrase when more than three layers wait: the first two are named and this counts the rest ("Routes, Stops and 2 more"); `{count}` is replaced. */
    moreLayers: string;
    /** Heading of the places per layer in a cluster's panel. */
    perLayer: string;
    /** Button that opens the places of the cluster that was just zoomed into; `{count}` is replaced. */
    showPlaces: string;
}
type __VLS_Props = {
    /** The layers to draw: each has an `id`, a `title` and one source, either vector `tiles`, `features` the page holds or `live` features it pushes; `children` and `meta` ride along. Setting it switches the map to the layer model: no default position, ids prefixed by their layer (`layer:id`), default details, `select` events with the layer. Replace a layer's `features` array, or call `setFeatures`, to change it. */
    layers?: MapLayerSpec[];
    /** Points to show, one pin each; kept for pages that have not moved to `layers`. Replace the array to change them; the map refits when the set of ids changes. Kept beside `features`, which takes points as well; the two are shown together. */
    points?: MapPoint[];
    /** Places to hold in the page: points, and lines or areas as GeoJSON geometries, all selectable and listed; kept for pages that have not moved to `layers`. Points cluster above `clusterAbove`. Pass a `shallowRef` array for thousands: it is read once per change, not tracked per item. */
    features?: MapFeature[];
    /** Vector-tile sources whose records the page never holds, such as geo-api's; kept for pages that have not moved to `layers`. The server clusters them and the map shows what the tiles contain. Replace the value to change sources. */
    tiles?: MapTileSource | MapTileSource[];
    /** URL of a MapLibre style JSON; the default is the style set once with `configureMap({ styleUrl })`, else a quiet greyscale vector style that needs no key. Changing it restyles the map in place. */
    styleUrl?: string;
    /** Longitude and latitude the map starts at. With `layers` there is no default: the map shows the world until a view or an extent is known. The older props default to South Tyrol. */
    center?: Position;
    /** Zoom the map starts at, used with `center`. */
    zoom?: number;
    /** West, south, east and north to fit on load and whenever the value changes. */
    bounds?: Bbox;
    /** With `layers`: fits the extent of the loaded `features` layers and of the tile layers' `bounds` once, when it is first known, with 40 px of padding and at most zoom 15. A map the user has moved is never refitted. */
    fit?: boolean;
    /** Lowest zoom the user can reach; 2 with `layers`. */
    minZoom?: number;
    /** Highest zoom the user can reach; 18 with `layers`. */
    maxZoom?: number;
    /** Moves the view to show every point and shape of `points` and `features` when the map loads and whenever the set of ids changes; tile data is never fitted. Applies to the older props; `layers` use `fit`. */
    fitToData?: boolean;
    /** Groups nearby points into numbered clusters once there are more points than this; `0` always clusters, `Infinity` never. Does not apply to `tiles`. */
    clusterAbove?: number;
    /** Distance in pixels within which points merge into one cluster; the older name of `clustering.radius`. */
    clusterRadius?: number;
    /** How points cluster: the `strategy` across layers (`merged` draws the banded pin where several layers share a cluster, `per-layer`, `per-layer-hide`), the `radius`, `maxZoom`, `maxBands` (layers that get a band, default 4) and `bandHeight`. Left out: today's pin and radius for one layer, the banded pin and a radius derived from its height as soon as two layers are on. */
    clustering?: MapClustering;
    /** The marker: `shape` `pin` (today's 69 x 76 pin, the default), `compact` or `dot`, and a `size` scale. */
    marker?: MapMarker;
    /** Per-feature look the component draws and knows no rule behind: `color`, `state` (`dimmed`, `inactive`, `stale`), a `label` and a `bearing` for live layers. Called for the features of `features` and `live` layers. */
    featureStyle?: (feature: MapLayerFeature) => MapFeatureStyle | undefined;
    /** Which features belong together: a function from the features to groups. Features that name a `parentId` are grouped without it. Without either, nothing is grouped; `groupByCoordinate` and `groupByProperty` are two rules a page may pass. */
    grouping?: MapGrouping;
    /** How groups render: `expandZoom` (default 15) is the zoom from which a group opens into its centre and satellites, below it a group is one marker with its size; `promoteOnSelect` (default true) makes the chosen satellite the centre. */
    groupOptions?: {
        expandZoom?: number;
        promoteOnSelect?: boolean;
    };
    /** An area to show, as WKT: a POLYGON or MULTIPOLYGON, longitude then latitude. An invalid text raises `error` and draws nothing. Drawing and editing an area is `MapAreaFilter`'s. */
    shape?: string;
    /** The attribution control: `auto` (compact, expanded at start and folded to the (i) after the first move), `full`, `compact` (folded from the start), or `{ custom, collapse }`. The OpenStreetMap credit and its licence link are always there; a style that omits them gets them appended. */
    attribution?: AttributionOption;
    /** Rows of the default details, in order, with a label and a format; without it every scalar property is shown. */
    detailFields?: DetailField[];
    /** Colour, name and letter per `kind`, to choose the colours instead of taking the hash of the kind: `{ parking: { color: 'map-kind-1', label: 'Car park' } }`. Layers get theirs from their own `color` and `initial`. In development a warning names kinds shown together whose hues are within 30 degrees. */
    kinds?: MapKinds;
    /** Pans to a place when it is selected, and zooms in far enough to leave its cluster when the selection comes from outside the pins. */
    centerOnSelect?: boolean;
    /** Draws the key to the pins over the map; turn it off where the page's own list of layers, such as `MapLayerRail`, already is the key. */
    showLegend?: boolean;
    /** Lets pins and shapes be focused and chosen; turn it off when the places are only context, as under a drawing tool. */
    selectable?: boolean;
    /** Shows the button that opens the list of features in view. Keep it on unless the page next to the map lists them already and says so. */
    showList?: boolean;
    /** Most features the list shows at once; the rest are reached by zooming. */
    listLimit?: number;
    /** Strings of the component; any key left out keeps its English default. Pass translations. */
    labels?: Partial<MapViewLabels>;
    /** Language tag (`it`, `de-CH`) of the numbers and of the list of layer titles the map writes; the browser's when left out. */
    locale?: string;
    /** Strings of MapLibre's own zoom and attribution controls, keyed like MapLibre's `locale` option (`NavigationControl.ZoomIn`). */
    controlLabels?: Record<string, string>;
};
type __VLS_Slots = {
    /** Detail of the selected place: `feature` (and `point`, its first name) is the place as the older props hold it, `record` the same place as the layer model has it, `layer` its layer with `meta`, `close` closes the panel, `back` returns to the cluster it was chosen from, `gone` says a live place is no longer reported. A card over the map's bottom left, a bottom sheet when the map is narrow; with `layers` and no slot the panel shows the title, the kind and the scalar properties. */
    detail?: (props: {
        point: MapFeature;
        feature: MapFeature;
        record: MapLayerFeature;
        layer: MapLayerSpec | undefined;
        close: () => void;
        back?: () => void;
        gone: boolean;
    }) => unknown;
    /** Details of a cluster, replacing the default list of its places: the `layer`, `count`, `layerCounts`, `members` when known, `bbox`, `shape`, `center`, `zoom` and `close`. Add actions here ("open these places elsewhere"). */
    cluster?: (props: MapClusterEvent & {
        close: () => void;
    }) => unknown;
    /** Details of a group of places that belong together, replacing the default list: `group`, `members`, `parent`, `bbox`, `shape`, `center`, `select` to choose one and `close`. */
    group?: (props: MapGroupEvent & {
        close: () => void;
        select: (id: string) => void;
    }) => unknown;
    /** Above the list of features in view: the page's own search field and its results. The map has no search of its own with `layers`. */
    header?: () => unknown;
    /** Key to the pins, drawn at the map's bottom right above the attribution; mark decorative parts `aria-hidden`. Without it, layers and kinds with a name make the key. */
    legend?: () => unknown;
    /** Extra controls in the top-left row beside the list button, such as drawing tools. */
    toolbar?: () => unknown;
    /** A polite status over the map's top centre, such as "12 vehicles, updated 5 s ago" with a "Read now" button. */
    status?: () => unknown;
    /** Replaces the text shown when no layer is switched on. */
    empty?: () => unknown;
    /** Actions under the content of the details, the same context as `detail`; used by the default details. */
    actions?: (props: {
        feature: MapFeature;
        record: MapLayerFeature;
        layer: MapLayerSpec | undefined;
        close: () => void;
    }) => unknown;
};
/** Everything drawn in the view, with its screen position and the pixels its marker covers: records, and clusters with their count. */
declare function featuresInView(): MapInView[];
/** Selects a feature by layer and record id; false when it is not known, which for tile features means not drawn yet. */
declare function selectFeature(layerId: string, id: string): boolean;
declare function fitTo(bbox: Bbox): void;
declare function flyTo(target: {
    center: Position;
    zoom?: number;
}): void;
type __VLS_ModelProps = {
    /** `id` of the selected place, or undefined; with `layers` it is `<layerId>:<recordId>`. Choosing a pin, a shape or a list entry sets it; choosing the same one again, Escape and the close button clear it. Places of tile layers can be selected from outside only once they have been in view; if they never come, `error` is raised. A place of a `features` or `live` layer is waited for until the layer holds features; if they come without it, `error` is raised and the selection cleared. */
    'selected'?: string | undefined;
    /** Ids of the layers that are on, with `layers`; left undefined, every layer is on. The ids of children count: a tile layer's children are the keys it draws. */
    'visible'?: string[] | undefined;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_base: import('vue').DefineComponent<__VLS_PublicProps, {
    /** The MapLibre `Map`, once created, for tools that draw on it. */
    map: import('vue').ShallowRef<MapLibreMap | undefined, MapLibreMap | undefined>;
    featuresInView: typeof featuresInView;
    select: typeof selectFeature;
    clearSelection: () => void;
    fitTo: typeof fitTo;
    flyTo: typeof flyTo;
    /** Rings the given selection keys on the map, from a search or a list row; an empty list removes them. */
    highlight: (ids: readonly string[]) => void;
    setLayerVisibility: (ids: string[]) => void;
    /** Replaces the features of a `features` or `live` layer, as a page that does not rebuild its `layers` array would; the layer's own array applies again when the page passes `layers` again. */
    setFeatures: (layerId: string, list: readonly MapFeatureInput[]) => void;
    /** Shows an area given as WKT, or removes it with undefined; the `shape` prop applies again when it changes. */
    setArea: (wkt: string | undefined) => void;
}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    select: (event: MapSelectEvent) => any;
    clear: (event: MapClearEvent) => any;
    error: (event: MapErrorEvent) => any;
    "update:selected": (value: string | undefined) => any;
    state: (event: MapStateEvent) => any;
    ready: (map: MapLibreMap) => any;
    boundschange: (bounds: Bbox) => any;
    hover: (event: MapHoverEvent) => any;
    selectcluster: (event: MapClusterEvent) => any;
    selectgroup: (event: MapGroupEvent) => any;
    "update:visible": (value: string[] | undefined) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    onSelect?: ((event: MapSelectEvent) => any) | undefined;
    onClear?: ((event: MapClearEvent) => any) | undefined;
    onError?: ((event: MapErrorEvent) => any) | undefined;
    "onUpdate:selected"?: ((value: string | undefined) => any) | undefined;
    onState?: ((event: MapStateEvent) => any) | undefined;
    onReady?: ((map: MapLibreMap) => any) | undefined;
    onBoundschange?: ((bounds: Bbox) => any) | undefined;
    onHover?: ((event: MapHoverEvent) => any) | undefined;
    onSelectcluster?: ((event: MapClusterEvent) => any) | undefined;
    onSelectgroup?: ((event: MapGroupEvent) => any) | undefined;
    "onUpdate:visible"?: ((value: string[] | undefined) => any) | undefined;
}>, {
    marker: MapMarker;
    points: MapPoint[];
    center: Position;
    shape: string;
    labels: Partial<MapViewLabels>;
    tiles: MapTileSource | MapTileSource[];
    locale: string;
    features: MapFeature[];
    zoom: number;
    layers: MapLayerSpec[];
    kinds: MapKinds;
    bounds: Bbox;
    attribution: AttributionOption;
    minZoom: number;
    clusterRadius: number;
    maxZoom: number;
    styleUrl: string;
    fit: boolean;
    fitToData: boolean;
    clusterAbove: number;
    clustering: MapClustering;
    featureStyle: (feature: MapLayerFeature) => MapFeatureStyle | undefined;
    grouping: MapGrouping;
    groupOptions: {
        expandZoom?: number;
        promoteOnSelect?: boolean;
    };
    detailFields: DetailField[];
    centerOnSelect: boolean;
    showLegend: boolean;
    selectable: boolean;
    showList: boolean;
    listLimit: number;
    controlLabels: Record<string, string>;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};

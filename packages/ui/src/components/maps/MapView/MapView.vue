<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { ArrowLeft, X } from '@lucide/vue'
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, toRaw, useId, useSlots, watch } from 'vue'
import type { Map as MapLibreMap, Marker } from 'maplibre-gl'
import { focusRing } from '../../../utils/classes'
import { useMediaQuery } from '../../../utils/useMediaQuery'
import type { AttributionOption } from '../../../utils/maps/attribution'
import { radiusWarning, resolveClustering, tileRadius } from '../../../utils/maps/clustering'
import type {
  MapAreaContext,
  MapClearEvent,
  MapClusterEvent,
  MapClustering,
  MapErrorEvent,
  MapFeatureStyle,
  MapGroup,
  MapGroupEvent,
  MapGrouping,
  MapHoverEvent,
  MapInView,
  MapLayerFeature,
  MapLayerSpec,
  MapMarker,
  MapSelectEvent,
  MapSelectSource,
  MapStateEvent,
} from '../../../utils/maps/contract'
import { distance2, inBbox, layerKey, matchFeatures, recordOfScene, unionBbox } from '../../../utils/maps/features'
import type { SceneFeature } from '../../../utils/maps/features'
import { bboxOfPositions, bboxToPolygon, clusterCell, convexHull, inPolygon, round } from '../../../utils/maps/geo'
import { markerScale } from '../../../utils/maps/layers'
import type { MapFeatureInput } from '../../../utils/maps/contract'
import { pinHeight, pinWidth } from '../../../utils/maps/pinImage'
import { membersOfGroup, resolveGroups } from '../../../utils/maps/grouping'
import { closeKinds, pinColorOf } from '../../../utils/maps/kinds'
import { compileLayers, compileLegacy } from '../../../utils/maps/layerModel'
import { parseShape } from '../../../utils/maps/shape'
import { CLUSTER_MAX_ZOOM, createScene } from '../../../utils/maps/scene'
import type { GroupSpec, RingShape, Scene, SceneItem, TileSpec } from '../../../utils/maps/scene'
import { configuredMapStyle, useElementWidth, useMapInstance } from '../../../utils/maps/useMapInstance'
import type { Bbox, MapShapeGeometry, Position } from '../../../utils/maps/types'
import { layersPhrase, zoomNotice } from '../../../utils/maps/zoomNotice'
import Button from '../../actions/Button/Button.vue'
import MapClusterList from './MapClusterList.vue'
import type { ClusterMember } from './MapClusterList.vue'
import MapDefaultDetail from './MapDefaultDetail.vue'
import type { DetailField } from './MapDefaultDetail.vue'
import MapPlaces from './MapPlaces.vue'
import type { PlaceRow } from './MapPlaces.vue'

export interface MapPoint {
  /** Stable identifier; it is the value of `selected` and what the list and the pins share. */
  id: string
  /** Longitude in degrees (WGS 84). For a place chosen from a tile cluster's list, which comes without coordinates, the cluster's. */
  lng: number
  /** Latitude in degrees (WGS 84). */
  lat: number
  /** Name of the place: its entry in the list and the keyboard's announcement, and the chip shown beside the selected pin. */
  label: string
  /** One or two characters in the pin's disc that name the kind of place ("P" for parking); the disc stays empty without it. */
  initial?: string
  /** Kind of place, such as a dataset id. It sets the disc colour, the same way for the same kind on every map; places without one share the neutral `map-pin` token. While a place is selected, pins of other kinds turn grey. */
  kind?: string
  /** Greys the pin out regardless of the selection, for places that are present but out of focus. */
  dimmed?: boolean
  /** Attributes of the record, set only on places that come from `tiles`: the tile feature's own properties, with the JSON in `data` merged in. */
  properties?: Record<string, unknown>
}

export interface MapShape {
  /** Stable identifier; it is the value of `selected`. Shapes and points share one id space. */
  id: string
  /** Name of the line or area: its entry in the list and the keyboard's announcement. */
  label: string
  /** GeoJSON geometry in WGS 84. For a shape chosen from `tiles`, the geometry as drawn in the tile, which may be cut at the tile's edge. */
  geometry: MapShapeGeometry
  /** Kind of place; it sets the colour as for a point, and shapes of other kinds turn grey while a place is selected. A shape has no pin, so it has no `initial`. */
  kind?: string
  /** Greys the shape out regardless of the selection. */
  dimmed?: boolean
  /** Attributes of the record, set only on shapes that come from `tiles`. */
  properties?: Record<string, unknown>
}

/** A place on the map: a point (`lng`, `lat`) or a shape (`geometry`). */
export type MapFeature = MapPoint | MapShape

export interface MapTileSource {
  /** URL template of the vector tiles with `{z}`, `{x}` and `{y}`, for example `https://geo.api.opendatahub.com/api/tiles/odhactivitypoi/{z}/{x}/{y}.pbf`. Needs CORS for the page. */
  url: string
  /** Names of the source layers to draw; each holds points, lines or areas. */
  layers: string[]
  /** Lowest zoom the server has tiles for. */
  minzoom?: number
  /** Highest zoom the server has tiles for; above it the last level is enlarged. */
  maxzoom?: number
  /** Kind of every place of the source: it sets the colour of its pins and shapes and takes part in the greying of other kinds, as `MapPoint.kind`. */
  kind?: string
  /** Letter in the disc of the source's pins, as `MapPoint.initial`. */
  initial?: string
  /** Property that holds a record's id; features without one cannot be selected. Defaults to `id`. */
  idProperty?: string
  /** Property that holds a record's name, tried before `title`, `name` and `Shortname`; a bare `data` string counts as `name`. */
  labelProperty?: string
  /** Server-side clustering, sent as `clusterradius` and `clustermaxzoom` (defaults: the radius at which pins do not overlap, 103, and 16) unless the URL has them; `false` sends `enableclustering=false`. Left out, the defaults are sent. The older geo-api tile endpoint ignores the radius, so its clusters can overlap. */
  clustering?: { radius?: number; maxZoom?: number } | false
}

export interface MapKindStyle {
  /** Colour of the kind's pin discs, lines and areas: the name of a colour token (`map-kind-1` to `map-kind-8` are made for it) or any CSS colour. Left out, the hue comes from a hash of the kind, as in the databrowser. Pick colours of similar lightness that pass 3:1 against white and carry the ink letter, as the kind tokens do. */
  color?: string
  /** Name of the kind in the key to the pins that `MapView` draws when `kinds` is given and the `legend` slot is not. */
  label?: string
  /** Letter in the disc of places of this kind that have no `initial` of their own. */
  initial?: string
}

/** Colour, name and letter per `kind`, keyed by the kind's string. */
export type MapKinds = Record<string, MapKindStyle>

export interface MapViewLabels {
  /** Accessible name of the map region. */
  map: string
  /** Text of the button that opens the list of the features in view, which is the screen-reader and keyboard alternative to the pins and works without WebGL. */
  list: string
  /** Name of a cluster, in the keyboard's announcement, the list and the cluster panel's heading; `{count}` is replaced by the number of places it holds. */
  cluster: string
  /** Name of the button that closes the detail panel. */
  close: string
  /** Shown while the map loads. */
  loading: string
  /** Shown when the map cannot start (no WebGL, style unreachable); the list of places keeps working. */
  loadError: string
  /** Read once when the pins take focus, to explain the arrow keys. */
  keyboard: string
  /** Accessible name and placeholder of the search field in the list. */
  search: string
  /** Count line of the list when it shows what is in view; `{shown}` and `{total}` are replaced. */
  inView: string
  /** Count line of the list when it shows search results; `{shown}` and `{total}` are replaced. */
  matches: string
  /** Shown in the list when nothing is in view. */
  noneInView: string
  /** Shown in the list when nothing matches the search. */
  noMatches: string
  /** Text of the button in a cluster's panel that zooms in until the cluster splits. */
  zoomIn: string
  /** Text of the button that returns from a place chosen from a cluster to the cluster's list. */
  back: string
  /** Text of the button that loads more of a cluster's places. */
  showMore: string
  /** Shown under a tile cluster's list when the server sent only some of its places. */
  clusterPartial: string
  /** Announced politely when a place is chosen; `{label}` is replaced by its name. */
  chosen: string
  /** Line under the list when places sit in clusters the server drew; `{count}` is replaced. */
  inClusters: string
  /** Shown when no layer is switched on. */
  nothingOn: string
  /** Shown when a drawn or given area holds no places. */
  noneInArea: string
  /** Shown in the details of a live place its feed no longer reports. */
  noLongerReported: string
  /** Row of the list and name of the group panel for places that belong together; `{count}` is replaced. */
  groupHere: string
  /** Announced politely after a click on a cluster zoomed to its places; `{count}` is replaced. */
  zoomed: string
  /** Shown once while tile layers start at a zoom level the map has not reached; `{layers}` is replaced by their titles as one phrase ("Routes and Stops"). */
  zoomToLayers: string
  /** The last item of that phrase when more than three layers wait: the first two are named and this counts the rest ("Routes, Stops and 2 more"); `{count}` is replaced. */
  moreLayers: string
  /** Heading of the places per layer in a cluster's panel. */
  perLayer: string
  /** Button that opens the places of the cluster that was just zoomed into; `{count}` is replaced. */
  showPlaces: string
}

const props = withDefaults(
  defineProps<{
    /** The layers to draw: each has an `id`, a `title` and one source, either vector `tiles`, `features` the page holds or `live` features it pushes; `children` and `meta` ride along. Setting it switches the map to the layer model: no default position, ids prefixed by their layer (`layer:id`), default details, `select` events with the layer. Replace a layer's `features` array, or call `setFeatures`, to change it. */
    layers?: MapLayerSpec[]
    /** Points to show, one pin each; kept for pages that have not moved to `layers`. Replace the array to change them; the map refits when the set of ids changes. Kept beside `features`, which takes points as well; the two are shown together. */
    points?: MapPoint[]
    /** Places to hold in the page: points, and lines or areas as GeoJSON geometries, all selectable and listed; kept for pages that have not moved to `layers`. Points cluster above `clusterAbove`. Pass a `shallowRef` array for thousands: it is read once per change, not tracked per item. */
    features?: MapFeature[]
    /** Vector-tile sources whose records the page never holds, such as geo-api's; kept for pages that have not moved to `layers`. The server clusters them and the map shows what the tiles contain. Replace the value to change sources. */
    tiles?: MapTileSource | MapTileSource[]
    /** URL of a MapLibre style JSON; the default is the style set once with `configureMap({ styleUrl })`, else a quiet greyscale vector style that needs no key. Changing it restyles the map in place. */
    styleUrl?: string
    /** Longitude and latitude the map starts at. With `layers` there is no default: the map shows the world until a view or an extent is known. The older props default to South Tyrol. */
    center?: Position
    /** Zoom the map starts at, used with `center`. */
    zoom?: number
    /** West, south, east and north to fit on load and whenever the value changes. */
    bounds?: Bbox
    /** With `layers`: fits the extent of the loaded `features` layers and of the tile layers' `bounds` once, when it is first known, with 40 px of padding and at most zoom 15. A map the user has moved is never refitted. */
    fit?: boolean
    /** Lowest zoom the user can reach; 2 with `layers`. */
    minZoom?: number
    /** Highest zoom the user can reach; 18 with `layers`. */
    maxZoom?: number
    /** Moves the view to show every point and shape of `points` and `features` when the map loads and whenever the set of ids changes; tile data is never fitted. Applies to the older props; `layers` use `fit`. */
    fitToData?: boolean
    /** Groups nearby points into numbered clusters once there are more points than this; `0` always clusters, `Infinity` never. Does not apply to `tiles`. */
    clusterAbove?: number
    /** Distance in pixels within which points merge into one cluster; the older name of `clustering.radius`. */
    clusterRadius?: number
    /** How points cluster: the `strategy` across layers (`merged` draws the banded pin where several layers share a cluster, `per-layer`, `per-layer-hide`), the `radius`, `maxZoom`, `maxBands` (layers that get a band, default 4) and `bandHeight`. Left out: today's pin and radius for one layer, the banded pin and a radius derived from its height as soon as two layers are on. */
    clustering?: MapClustering
    /** The marker: `shape` `pin` (today's 69 x 76 pin, the default), `compact` or `dot`, and a `size` scale. */
    marker?: MapMarker
    /** Per-feature look the component draws and knows no rule behind: `color`, `state` (`dimmed`, `inactive`, `stale`), a `label` and a `bearing` for live layers. Called for the features of `features` and `live` layers. */
    featureStyle?: (feature: MapLayerFeature) => MapFeatureStyle | undefined
    /** Which features belong together: a function from the features to groups. Features that name a `parentId` are grouped without it. Without either, nothing is grouped; `groupByCoordinate` and `groupByProperty` are two rules a page may pass. */
    grouping?: MapGrouping
    /** How groups render: `expandZoom` (default 15) is the zoom from which a group opens into its centre and satellites, below it a group is one marker with its size; `promoteOnSelect` (default true) makes the chosen satellite the centre. */
    groupOptions?: { expandZoom?: number; promoteOnSelect?: boolean }
    /** An area to show, as WKT: a POLYGON or MULTIPOLYGON, longitude then latitude. An invalid text raises `error` and draws nothing. Drawing and editing an area is `MapAreaFilter`'s. */
    shape?: string
    /** The attribution control: `auto` (compact, expanded at start and folded to the (i) after the first move), `full`, `compact` (folded from the start), or `{ custom, collapse }`. The OpenStreetMap credit and its licence link are always there; a style that omits them gets them appended. */
    attribution?: AttributionOption
    /** Rows of the default details, in order, with a label and a format; without it every scalar property is shown. */
    detailFields?: DetailField[]
    /** Colour, name and letter per `kind`, to choose the colours instead of taking the hash of the kind: `{ parking: { color: 'map-kind-1', label: 'Car park' } }`. Layers get theirs from their own `color` and `initial`. In development a warning names kinds shown together whose hues are within 30 degrees. */
    kinds?: MapKinds
    /** Pans to a place when it is selected, and zooms in far enough to leave its cluster when the selection comes from outside the pins. */
    centerOnSelect?: boolean
    /** Draws the key to the pins over the map; turn it off where the page's own list of layers, such as `MapLayerRail`, already is the key. */
    showLegend?: boolean
    /** Lets pins and shapes be focused and chosen; turn it off when the places are only context, as under a drawing tool. */
    selectable?: boolean
    /** Shows the button that opens the list of features in view. Keep it on unless the page next to the map lists them already and says so. */
    showList?: boolean
    /** Most features the list shows at once; the rest are reached by zooming. */
    listLimit?: number
    /** Strings of the component; any key left out keeps its English default. Pass translations. */
    labels?: Partial<MapViewLabels>
    /** Language tag (`it`, `de-CH`) of the numbers and of the list of layer titles the map writes; the browser's when left out. */
    locale?: string
    /** Strings of MapLibre's own zoom and attribution controls, keyed like MapLibre's `locale` option (`NavigationControl.ZoomIn`). */
    controlLabels?: Record<string, string>
  }>(),
  {
    layers: undefined,
    points: () => [],
    features: () => [],
    tiles: undefined,
    styleUrl: undefined,
    center: undefined,
    zoom: undefined,
    bounds: undefined,
    fit: false,
    minZoom: undefined,
    maxZoom: undefined,
    fitToData: true,
    clusterAbove: 20,
    clusterRadius: undefined,
    clustering: undefined,
    marker: undefined,
    featureStyle: undefined,
    grouping: undefined,
    groupOptions: undefined,
    shape: undefined,
    attribution: undefined,
    detailFields: undefined,
    kinds: undefined,
    centerOnSelect: true,
    showLegend: true,
    selectable: true,
    showList: true,
    listLimit: 50,
    labels: () => ({}),
    locale: undefined,
    controlLabels: undefined,
  },
)

const emit = defineEmits<{
  /** The map is created and its style is loaded; the payload is the MapLibre `Map`, for tools that draw on it. */
  ready: [map: MapLibreMap]
  /** The visible area changed (pan, zoom, fit); the payload is west, south, east, north in degrees. */
  boundschange: [bounds: Bbox]
  /** The pointer is over a point, or left it: the feature and its layer. */
  hover: [event: MapHoverEvent]
  /** A feature was chosen, by pointer, keyboard, the list or the `selected` model: the feature, its layer (with its `meta`) and where the choice came from. */
  select: [event: MapSelectEvent]
  /** The selection ended; the payload holds the feature that was selected. */
  clear: [event: MapClearEvent]
  /** A cluster's details were opened: how many places it holds, per layer when known, its members when known, and its `bbox`, `shape` (the hull of the members, else its grid cell) and `center`. */
  selectcluster: [event: MapClusterEvent]
  /** A group's details were opened: its members, its parent, and the same area context. */
  selectgroup: [event: MapGroupEvent]
  /** The view or the selection changed, after 200 ms of calm: centre, zoom, bounds, the selected id and the ids of the layers that are on. The component never reads or writes the page URL. */
  state: [event: MapStateEvent]
  /** Something the page should know: a selected feature that never came into view, a layer that failed, an invalid `shape`. */
  error: [event: MapErrorEvent]
}>()

/** `id` of the selected place, or undefined; with `layers` it is `<layerId>:<recordId>`. Choosing a pin, a shape or a list entry sets it; choosing the same one again, Escape and the close button clear it. Places of tile layers can be selected from outside only once they have been in view; if they never come, `error` is raised. A place of a `features` or `live` layer is waited for until the layer holds features; if they come without it, `error` is raised and the selection cleared. */
const selected = defineModel<string | undefined>('selected')

/** Ids of the layers that are on, with `layers`; left undefined, every layer is on. The ids of children count: a tile layer's children are the keys it draws. */
const visible = defineModel<string[] | undefined>('visible')

defineSlots<{
  /** Detail of the selected place: `feature` (and `point`, its first name) is the place as the older props hold it, `record` the same place as the layer model has it, `layer` its layer with `meta`, `close` closes the panel, `back` returns to the cluster it was chosen from, `gone` says a live place is no longer reported. A card over the map's bottom left, a bottom sheet when the map is narrow; with `layers` and no slot the panel shows the title, the kind and the scalar properties. */
  detail?: (props: { point: MapFeature; feature: MapFeature; record: MapLayerFeature; layer: MapLayerSpec | undefined; close: () => void; back?: () => void; gone: boolean }) => unknown
  /** Details of a cluster, replacing the default list of its places: the `layer`, `count`, `layerCounts`, `members` when known, `bbox`, `shape`, `center`, `zoom` and `close`. Add actions here ("open these places elsewhere"). */
  cluster?: (props: MapClusterEvent & { close: () => void }) => unknown
  /** Details of a group of places that belong together, replacing the default list: `group`, `members`, `parent`, `bbox`, `shape`, `center`, `select` to choose one and `close`. */
  group?: (props: MapGroupEvent & { close: () => void; select: (id: string) => void }) => unknown
  /** Above the list of features in view: the page's own search field and its results. The map has no search of its own with `layers`. */
  header?: () => unknown
  /** Key to the pins, drawn at the map's bottom right above the attribution; mark decorative parts `aria-hidden`. Without it, layers and kinds with a name make the key. */
  legend?: () => unknown
  /** Extra controls in the top-left row beside the list button, such as drawing tools. */
  toolbar?: () => unknown
  /** A polite status over the map's top centre, such as "12 vehicles, updated 5 s ago" with a "Read now" button. */
  status?: () => unknown
  /** Replaces the text shown when no layer is switched on. */
  empty?: () => unknown
  /** Actions under the content of the details, the same context as `detail`; used by the default details. */
  actions?: (props: { feature: MapFeature; record: MapLayerFeature; layer: MapLayerSpec | undefined; close: () => void }) => unknown
}>()

interface ClusterState {
  item: SceneItem
  members: ClusterMember[]
  /** How many of `members` the list shows. */
  shown: number
  positions: Position[]
  more: boolean
  loading: boolean
}

interface GroupState {
  group: MapGroup
  members: MapLayerFeature[]
  parent?: MapLayerFeature
  context: MapAreaContext
}

interface Row extends PlaceRow {
  item?: SceneItem
  feature?: MapFeature
  group?: MapGroup
}

/** Members of a client cluster read at once, for the hull of its places; the list shows them 25 at a time. */
const CLUSTER_FETCH = 500
const CLUSTER_MORE = 100
const CLUSTER_PAGE = 25
const MAX_FOCUSABLE = 150

const text = computed<MapViewLabels>(() => ({
  map: 'Map',
  list: 'Features in view',
  cluster: '{count} places',
  close: 'Close details',
  loading: 'Loading map',
  loadError: 'The map could not be loaded.',
  keyboard: 'Places on the map. Use the arrow keys to move between them, Enter to choose (Shift+Enter opens the places of a cluster), Escape to clear.',
  search: 'Search places',
  inView: '{shown} of {total} places in view',
  matches: '{shown} of {total} places match',
  noneInView: 'No places in view. Zoom out.',
  noMatches: 'No place matches.',
  zoomIn: 'Zoom in',
  back: 'Back to the list',
  showMore: 'Show more',
  clusterPartial: 'This list shows only some of the places. Zoom in to see them all.',
  chosen: '{label} selected',
  inClusters: 'and {count} more in clusters: zoom in',
  nothingOn: 'Nothing is switched on.',
  noneInArea: 'No places in this area.',
  noLongerReported: 'No longer reported',
  groupHere: '{count} places here',
  zoomed: 'Zoomed to {count} places',
  zoomToLayers: 'Zoom in to see {layers}',
  moreLayers: '{count} more',
  perLayer: 'Places per layer',
  showPlaces: 'Show {count} places',
  ...props.labels,
}))
const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = values[key]
    return value === undefined ? match : typeof value === 'number' ? new Intl.NumberFormat(props.locale).format(value) : value
  })

const slots = useSlots()
const root = ref<HTMLElement>()
const canvas = ref<HTMLElement>()
const panel = ref<HTMLElement>()
const proxy = ref<HTMLElement>()
const listToggle = ref<HTMLElement>()
const listId = useId()
const hintId = useId()
const proxyId = useId()
const headingId = useId()
const width = useElementWidth(root)
const compact = computed(() => width.value > 0 && width.value < 560)
const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
const duration = (ms: number) => (reducedMotion.value ? 0 : ms)

const layered = computed(() => props.layers !== undefined)
const tileList = computed(() => (Array.isArray(props.tiles) ? props.tiles : props.tiles ? [props.tiles] : []))
/** Features a page set with `setFeatures`, over the layers' own until the page passes `layers` again. */
const featureOverrides = shallowRef<ReadonlyMap<string, readonly MapFeatureInput[]>>(new Map())
const areaOverride = ref<{ wkt: string | undefined }>()
watch(() => props.layers, () => (featureOverrides.value = new Map()))
watch(() => props.shape, () => (areaOverride.value = undefined))

const compiled = computed(() =>
  layered.value ? compileLayers(toRaw(props.layers!), visible.value, props.kinds, featureOverrides.value) : compileLegacy(toRaw(props.points), toRaw(props.features), tileList.value, props.kinds),
)
const features = computed(() => compiled.value.features)
const tileSpecs = computed<TileSpec[]>(() => compiled.value.tiles)
const kindsOf = computed(() => compiled.value.kinds)
const byId = computed(() => new Map([...features.value, ...compiled.value.live.flatMap((live) => live.features)].map((feature) => [feature.id, feature])))
const liveLayerIds = computed(() => new Set(compiled.value.live.map((live) => live.layerId)))
const layerOf = (id: string | undefined) => (id === undefined ? undefined : compiled.value.specs.get(id))
const layerTitle = (id: string) => compiled.value.specs.get(id)?.title ?? compiled.value.layers.find((layer) => layer.id === id)?.title ?? id
const recordOf = (feature: SceneFeature) => recordOfScene(feature, compiled.value.layers.find((layer) => layer.id === feature.layerId)?.kind)

const clustering = computed(() => features.value.filter((feature) => !feature.isShape).length > props.clusterAbove)
const clusterInput = computed(() => ({ ...props.clustering, radius: props.clustering?.radius ?? props.clusterRadius }))
// The client radius follows the layers that merge in the browser; a tile source's follows only its own keys, so a toggle never changes a tile URL.
const settings = computed(() => resolveClustering(clusterInput.value, props.marker, compiled.value.layers.filter((layer) => layer.source === 'features').length))
const tileRadiusOf = (tile: TileSpec) => tileRadius(clusterInput.value, props.marker, tile.keys?.length ?? 0)
const styleOf = computed(() => (props.featureStyle ? (feature: SceneFeature) => props.featureStyle!(recordOf(feature)) : undefined))

const startCenter = computed<Position | undefined>(() => props.center ?? (!layered.value && !props.bounds ? [11.35, 46.5] : undefined))
const styleUrl = computed(() => props.styleUrl ?? configuredMapStyle())
const { map, maplibre, status, onStyleLoad, setStyle } = useMapInstance(canvas, () => ({
  style: styleUrl.value,
  center: startCenter.value,
  zoom: props.zoom ?? (startCenter.value ? 8 : undefined),
  minZoom: props.minZoom ?? (layered.value ? 2 : undefined),
  maxZoom: props.maxZoom ?? (layered.value ? 18 : undefined),
  locale: props.controlLabels,
  attribution: props.attribution,
}))

const shapeText = computed(() => (areaOverride.value ? areaOverride.value.wkt : props.shape))
const parsedShape = computed(() => (shapeText.value ? parseShape(shapeText.value) : undefined))
const areaGeometry = computed(() => parsedShape.value?.shape)
watch(
  parsedShape,
  (result) => {
    if (result?.error) emit('error', { code: 'shape-invalid', message: result.error })
  },
  { immediate: true },
)

// A place chosen from tiles is known only from what was drawn or listed when it was chosen.
const pickedItem = shallowRef<SceneItem>()
const pickedFeature = shallowRef<MapFeature>()
const pickedKey = ref<string>()
const pickedLayer = ref<string>()
const retained = shallowRef<SceneFeature>()
const selectedFeature = computed(() => {
  const id = selected.value
  if (id === undefined) return undefined
  const own = byId.value.get(id) ?? (retained.value?.id === id ? retained.value : undefined)
  if (own) return own.source
  return pickedKey.value === id ? pickedFeature.value : undefined
})
const gone = computed(() => selected.value !== undefined && !byId.value.has(selected.value) && retained.value?.id === selected.value)
const selectedRecord = computed<MapLayerFeature | undefined>(() => {
  const id = selected.value
  if (id === undefined) return undefined
  const own = byId.value.get(id) ?? (retained.value?.id === id ? retained.value : undefined)
  if (own) return recordOf(own)
  const feature = pickedKey.value === id ? pickedFeature.value : undefined
  if (!feature) return undefined
  const shape = 'geometry' in feature
  return {
    layerId: pickedLayer.value ?? '',
    id: pickedItem.value?.id ?? feature.id,
    title: feature.label,
    kind: feature.kind,
    properties: feature.properties ?? {},
    geometry: shape ? feature.geometry : { type: 'Point', coordinates: [feature.lng, feature.lat] },
  }
})
/** The record behind a drawn item: ours when the page holds it, else one made from what the tile carried. */
function recordOfItem(item: SceneItem): MapLayerFeature | undefined {
  const own = item.id === undefined ? undefined : byId.value.get(item.id)
  if (own) return recordOf(own)
  const feature = item.feature
  if (!feature) return undefined
  return {
    layerId: item.layerId ?? '',
    id: item.id ?? feature.id,
    title: feature.label,
    kind: feature.kind,
    properties: feature.properties ?? {},
    geometry: 'geometry' in feature ? feature.geometry : { type: 'Point', coordinates: [feature.lng, feature.lat] },
  }
}
const selectedLayer = computed(() => layerOf(selectedRecord.value?.layerId))

let scene: Scene | undefined
const visibleItems = shallowRef<SceneItem[]>([])
const view = ref<{ bounds: Bbox; center: Position; zoom: number }>()
const hovered = shallowRef<SceneItem>()
const rovingKey = ref<string>()
const proxyFocused = ref(false)
const cluster = ref<ClusterState>()
const groupState = ref<GroupState>()
const listOpen = ref(false)
const query = ref('')
const announcement = ref('')
const chips = shallowRef<{ hover: Marker; selected: Marker; hoverElement: HTMLElement; selectedElement: HTMLElement }>()
let pendingNearest: Position | undefined
let viaCluster = false
let fitted = ''
let fittedOnce = false
let frame = 0
let source: MapSelectSource = 'api'
let awaiting: string | undefined
let lastRecord: MapLayerFeature | undefined
let stateTimer: ReturnType<typeof setTimeout> | undefined

const sceneOptions = () => ({
  features: features.value,
  parts: compiled.value.parts,
  live: compiled.value.live,
  clustering: clustering.value,
  clusterSettings: settings.value,
  tileRadius: tileRadiusOf,
  layers: compiled.value.layers,
  kinds: kindsOf.value,
  tiles: tileSpecs.value,
  activeKind: selectedFeature.value?.kind,
  activeId: selected.value,
  activeTileId: pickedItem.value?.tiles ? pickedItem.value.id : selected.value,
  interactive: props.selectable,
  area: areaGeometry.value as GeoJSON.Geometry | undefined,
  featureStyle: styleOf.value,
  groups: groupSpecs.value,
  expandZoom: props.groupOptions?.expandZoom,
  promoteOnSelect: props.groupOptions?.promoteOnSelect,
})

/** The id `selected` holds for an item: tile places carry their own id, which the layer prefixes in the layer model. */
const keyOfItem = (item: SceneItem): string | undefined => (item.id === undefined ? undefined : item.tiles && layered.value && item.layerId ? layerKey(item.layerId, item.id) : item.id)

const clusterName = (item: SceneItem) => {
  const base = fill(text.value.cluster, { count: item.count })
  const parts = item.layerCounts ? Object.entries(item.layerCounts).sort((a, b) => b[1] - a[1]).map(([id, count]) => `${layerTitle(id)} ${count}`) : []
  return parts.length > 1 ? `${base} (${parts.join(', ')})` : base
}

// West to east, then north to south: the order the arrow keys walk. Past the cap the ones nearest the middle stay.
const focusable = computed(() => {
  let items = visibleItems.value
  const middle = view.value?.center
  if (items.length > MAX_FOCUSABLE && middle) items = [...items].sort((a, b) => distance2([a.lng, a.lat], middle) - distance2([b.lng, b.lat], middle)).slice(0, MAX_FOCUSABLE)
  return [...items].sort((a, b) => a.lng - b.lng || b.lat - a.lat)
})
const labelOfItem = (item: SceneItem) => (item.type === 'cluster' ? clusterName(item) : item.type === 'group' ? fill(text.value.groupHere, { count: item.count }) : item.label)
const activeItem = computed(() => {
  const items = focusable.value
  return items.find((item) => item.key === rovingKey.value) ?? items.find((item) => keyOfItem(item) !== undefined && keyOfItem(item) === selected.value) ?? items[0]
})
const optionId = (item: SceneItem) => `${proxyId}-${focusable.value.indexOf(item)}`

const groups = computed<MapGroup[]>(() => {
  if (!props.grouping && !features.value.some((feature) => feature.parentId)) return []
  return resolveGroups(features.value.map(recordOf), props.grouping)
})

/** Every feature of a record id; record ids are unique per layer, so the same id on two layers is two features. */
const byRecord = computed(() => {
  const found = new Map<string, SceneFeature[]>()
  for (const feature of byId.value.values()) found.set(feature.recordId, [...(found.get(feature.recordId) ?? []), feature])
  return found
})

/** The features of a group: its ids resolved within the layer of its parent, or of its first member, before any other layer. */
function membersFor(group: MapGroup): SceneFeature[] {
  const ids = membersOfGroup(group)
  const home = (byRecord.value.get(group.parent ?? ids[0] ?? '') ?? [])[0]?.layerId
  const out: SceneFeature[] = []
  for (const id of ids) {
    const candidates = byRecord.value.get(id) ?? []
    const found = candidates.find((candidate) => candidate.layerId === home) ?? candidates[0]
    if (found && !out.includes(found)) out.push(found)
  }
  return out
}

const groupSpecs = computed<GroupSpec[]>(() =>
  groups.value.map((group) => {
    const members = membersFor(group)
    const parent = group.parent ? members.find((member) => member.recordId === group.parent) : undefined
    return { id: group.id, keys: members.filter((member) => !member.isShape).map((member) => member.id), parent: parent?.id }
  }),
)

function refresh(idle = false) {
  if (!scene) return
  visibleItems.value = scene.inView()
  if (pendingNearest) {
    const [lng, lat] = pendingNearest
    pendingNearest = undefined
    const nearest = [...visibleItems.value].sort((a, b) => distance2([a.lng, a.lat], [lng, lat]) - distance2([b.lng, b.lat], [lng, lat]))[0]
    if (nearest) rovingKey.value = nearest.key
  }
  settleAwaited(idle)
}

let pendingIdle = false
function schedule(idle = false) {
  pendingIdle ||= idle
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    const fromIdle = pendingIdle
    pendingIdle = false
    refresh(fromIdle)
  })
}

/** A feature selected from outside that the tiles had not drawn yet is chosen when it comes into view; if the map is idle and it is not there, `error` is raised and nothing is selected. */
function settleAwaited(idle: boolean) {
  if (awaiting === undefined) return
  // A selection made since replaces the wait: the old key is neither reported nor allowed to clear the new one.
  if (selected.value !== awaiting) {
    awaiting = undefined
    return
  }
  const id = awaiting
  const item = visibleItems.value.find((entry) => entry.type !== 'cluster' && keyOfItem(entry) === id)
  if (item) {
    awaiting = undefined
    pickedItem.value = item
    pickedFeature.value = item.feature
    pickedKey.value = id
    pickedLayer.value = item.layerId
    scene?.markSelected(item.tiles ? item.id : id, item)
    scene?.look()
    emitSelect()
  } else if (idle) {
    awaiting = undefined
    emit('error', { code: 'selection-not-found', message: id })
    selected.value = undefined
  }
}

const extentOfData = (): Bbox | undefined => {
  const boxes: Bbox[] = []
  const own = unionBbox(features.value)
  if (own) boxes.push(own)
  for (const tile of tileSpecs.value) if (tile.bounds) boxes.push(tile.bounds)
  return boxes.length ? [Math.min(...boxes.map((b) => b[0])), Math.min(...boxes.map((b) => b[1])), Math.max(...boxes.map((b) => b[2])), Math.max(...boxes.map((b) => b[3]))] : undefined
}

/** A view that lands below the lowest tile zoom is raised to it, so that something is drawn. */
function raiseToTiles(instance: MapLibreMap) {
  const lowest = Math.min(...tileSpecs.value.map((tile) => tile.minzoom ?? 0))
  if (tileSpecs.value.length && Number.isFinite(lowest) && instance.getZoom() < lowest) instance.setZoom(lowest)
}

function fit(animate: boolean) {
  const instance = map.value
  if (!instance) return
  if (layered.value) {
    if (!props.fit || fittedOnce) return
    const box = extentOfData()
    if (!box) return
    fittedOnce = true
    instance.fitBounds([[box[0], box[1]], [box[2], box[3]]], { padding: 40, maxZoom: 15, duration: animate ? duration(400) : 0 })
    raiseToTiles(instance)
    return
  }
  const box = unionBbox(features.value)
  const signature = features.value.map((feature) => feature.id).join('|')
  if (!props.fitToData || !box || signature === fitted) return
  fitted = signature
  instance.fitBounds([[box[0], box[1]], [box[2], box[3]]], { padding: { top: 90, right: 50, bottom: 30, left: 50 }, maxZoom: 14, duration: animate ? duration(400) : 0 })
}

function applyBounds(instance: MapLibreMap) {
  if (!props.bounds) return
  const [west, south, east, north] = props.bounds
  instance.fitBounds([[west, south], [east, north]], { padding: 40, maxZoom: 15, duration: 0 })
  raiseToTiles(instance)
}

function readView(instance: MapLibreMap): Bbox {
  const bounds = instance.getBounds()
  const box: Bbox = [bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth()]
  const center = instance.getCenter()
  view.value = { bounds: box, center: [center.lng, center.lat], zoom: instance.getZoom() }
  return box
}

function emitState() {
  if (stateTimer) clearTimeout(stateTimer)
  stateTimer = setTimeout(() => {
    stateTimer = undefined
    const current = view.value
    if (!current) return
    emit('state', { center: current.center, zoom: current.zoom, bounds: current.bounds, selected: selected.value, layers: layered.value ? (visible.value ?? compiled.value.layers.map((layer) => layer.id)) : [] })
  }, 200)
}

/** Where the chip sits against the marker it names: beside the pin's head, or beside a dot or a live marker. */
function chipOffset(item: SceneItem): [number, number] {
  const { marker } = settings.value
  const scale = markerScale(marker)
  if (item.live || marker.shape === 'dot') {
    const diameter = item.live ? 16 : 16 * marker.size
    return [diameter / 2 + 4, -9]
  }
  return [34.5 * scale + 2, -(pinHeight - 8) * scale * 0.65]
}

function placeChip(marker: Marker | undefined, item: SceneItem | undefined) {
  const instance = map.value
  if (!marker || !instance) return
  if (item) marker.setOffset(chipOffset(item)).setLngLat([item.lng, item.lat]).addTo(instance)
  else marker.remove()
}

onStyleLoad((instance, module) => {
  if (!scene) {
    scene = createScene(
      instance,
      sceneOptions,
      {
        pick: (item, event) => {
          rovingKey.value = item.key
          activate(item, 'pointer', event.shift)
        },
        hover: (item) => {
          hovered.value = item
          emit('hover', { feature: item ? recordOfItem(item) : undefined, layer: layerOf(item?.layerId) })
        },
        warn: (layerId, message) => emit('error', { code: 'data-ignored', layerId, message }),
      },
      canvas.value!,
    )
    const element = () => Object.assign(document.createElement('div'), { style: 'pointer-events:none' })
    const [hoverElement, selectedElement] = [element(), element()]
    const marker = (el: HTMLElement) => new module.Marker({ element: el, anchor: 'top-left', offset: [36.5, -44] })
    chips.value = { hover: marker(hoverElement), selected: marker(selectedElement), hoverElement, selectedElement }
    // A chip beside a marker names where the marker was; once the view moves, or a group lays itself out again, it is stale.
    instance.on('movestart', () => {
      if (!hovered.value) return
      hovered.value = undefined
      emit('hover', { feature: undefined, layer: undefined })
    })
    instance.on('idle', () => schedule(true))
    instance.on('moveend', () => {
      schedule()
      emit('boundschange', readView(instance))
      emitState()
    })
    readView(instance)
    emit('ready', instance)
  }
  scene.install()
  scene.look()
  scene.markSelected(pickedItem.value?.tiles ? pickedItem.value.id : selected.value, pickedItem.value)
  if (props.bounds) applyBounds(instance)
  fit(false)
  schedule()
})

watch(() => props.bounds, () => map.value && applyBounds(map.value))

// A live update changes the data, not the view: it asks for no `state` event.
watch([compiled, clustering, settings, styleOf, areaGeometry, groupSpecs], () => {
  scene?.sync()
  fit(true)
  schedule()
})
watch(styleUrl, (url) => setStyle(url))

// A live place that stops being reported stays selected with its last position.
watch(
  [byId, selected],
  () => {
    const found = selected.value === undefined ? undefined : byId.value.get(selected.value)
    if (found) retained.value = found
    else if (selected.value === undefined) retained.value = undefined
  },
  { immediate: true },
)

watch(
  () => radiusWarning(settings.value),
  (message) => {
    if (message && typeof process !== 'undefined' && process.env.NODE_ENV !== 'production') console.warn(message)
  },
  { immediate: true },
)

const transient = computed(() => {
  const item = hovered.value ?? (proxyFocused.value ? activeItem.value : undefined)
  return item?.type === 'point' && keyOfItem(item) !== selected.value ? item : undefined
})
const selectedPin = computed(() => visibleItems.value.find((item) => item.type === 'point' && keyOfItem(item) === selected.value))
watch(transient, (item) => placeChip(chips.value?.hover, item))
watch(selectedPin, (item) => placeChip(chips.value?.selected, item))

const highlighted = shallowRef<readonly string[]>([])

/** The shape of the marker the focus ring goes over. */
function ringShapeOf(item: SceneItem | undefined): RingShape {
  const { marker } = settings.value
  if (item?.live || marker.shape === 'dot') return { dot: item?.live ? 16 : 16 * marker.size }
  return { extra: item?.extra ?? 0, scale: markerScale(marker) }
}

function drawRing() {
  const item = proxyFocused.value ? activeItem.value : undefined
  const positions: Position[] = []
  if (item && (item.type === 'point' || item.type === 'cluster' || item.type === 'group')) positions.push([item.lng, item.lat])
  for (const id of highlighted.value) {
    const found = byId.value.get(id)
    const drawn = found ? undefined : visibleItems.value.find((entry) => entry.type === 'point' && keyOfItem(entry) === id)
    if (found && !found.isShape) positions.push(found.position)
    else if (drawn) positions.push([drawn.lng, drawn.lat])
  }
  scene?.ring(positions, ringShapeOf(item))
  scene?.markFocused(item)
}
watch([activeItem, proxyFocused, highlighted], drawRing)
// What is highlighted can move with the view, so it follows what is drawn; a map with no highlight does not.
watch(visibleItems, () => highlighted.value.length && drawRing())

// The dashed connector of an open group goes to the satellite under the pointer, else to the selected one.
watch([hovered, selected], () => scene?.groupLink(hovered.value?.type === 'point' && hovered.value.id ? hovered.value.id : selected.value))

// Kinds shown together whose colours are alike are told apart by hue alone, which fails for many people.
const warned = new Set<string>()
watch(
  [compiled, () => props.kinds],
  () => {
    if (typeof process === 'undefined' || process.env.NODE_ENV === 'production') return
    const kinds = new Set<string>()
    for (const { source: feature } of features.value) if (feature.kind) kinds.add(feature.kind)
    for (const tile of tileSpecs.value) if (tile.kind) kinds.add(tile.kind)
    const colors = Object.fromEntries([...kinds].map((kind) => [kind, pinColorOf(kind, kindsOf.value, canvas.value)]))
    for (const [a, b] of closeKinds(colors)) {
      const key = [a, b].sort().join('|')
      if (warned.has(key)) continue
      warned.add(key)
      console.warn(`MapView: the kinds "${a}" and "${b}" have colours within 30 degrees of hue (${colors[a]}, ${colors[b]}). Name colours that differ more in the \`kinds\` prop, for example the map-kind-1 to map-kind-8 tokens.`)
    }
  },
  { immediate: true },
)

const legendKinds = computed(() => {
  const shown = layered.value ? [...new Set(compiled.value.layers.map((layer) => layer.kind))] : Object.keys(kindsOf.value)
  return shown.flatMap((kind) => {
    const style = kindsOf.value[kind]
    return style?.label ? [{ kind, label: style.label, color: pinColorOf(kind, kindsOf.value, canvas.value) }] : []
  })
})
const drawLegend = computed(() => props.showLegend && (!!slots.legend || (layered.value ? legendKinds.value.length > 1 : legendKinds.value.length > 0)))

function announce(message: string) {
  announcement.value = ''
  void nextTick(() => (announcement.value = message))
}

function emitSelect() {
  const record = selectedRecord.value
  if (!record) return
  lastRecord = record
  emit('select', { feature: record, layer: layerOf(record.layerId), source })
  source = 'api'
}

/** Layers whose features come from tiles: a selection in them can only be found once drawn. */
const tileLayerIds = computed(() => new Set(tileSpecs.value.flatMap((tile) => [tile.layerId, ...(tile.keys ?? []).map((key) => key.id)])))
const layerIdOfKey = (key: string) => [...compiled.value.specs.keys()].filter((id) => key.startsWith(`${id}:`)).sort((a, b) => b.length - a.length)[0]
let waitingKey: string | undefined
const isTileKey = (key: string) => tileLayerIds.value.has(layerIdOfKey(key) ?? '') || (!layered.value && tileSpecs.value.length > 0)

/** A `features` or `live` layer that already holds features but not this place: the page has passed its data, so the place is not there. */
const absentFromLoadedLayer = (key: string) => {
  const layerId = layered.value && !isTileKey(key) ? layerIdOfKey(key) : undefined
  return layerId !== undefined && [...byId.value.values()].some((feature) => feature.layerId === layerId)
}

function selectionNotFound(id: string) {
  waitingKey = undefined
  emit('error', { code: 'selection-not-found', message: id })
  selected.value = undefined
}

function armAwaiting(id: string) {
  awaiting = id
  waitingKey = undefined
  // An `idle` from before the tiles of this selection were there must not count as the map being done drawing them.
  pendingIdle = false
  schedule()
}

/** What follows a selection once its feature is known: the event, the announcement and the move. */
function selectionFound(id: string, initial: boolean) {
  const found = byId.value.get(id)
  emitSelect()
  if (initial) return
  announce(fill(text.value.chosen, { label: found?.label ?? pickedFeature.value?.label ?? id }))
  const instance = map.value
  if (!instance || !props.centerOnSelect) return
  if (!found) {
    if (pickedItem.value && pickedKey.value === id) instance.easeTo({ center: [pickedItem.value.lng, pickedItem.value.lat], duration: duration(500) })
    return
  }
  if (found.isShape) {
    const [west, south, east, north] = found.bbox
    const bounds = readView(instance)
    const inside = inBbox([west, south], bounds) && inBbox([east, north], bounds)
    if (inside) instance.easeTo({ center: found.position, duration: duration(500) })
    else instance.fitBounds([[west, south], [east, north]], { padding: 60, maxZoom: 16, duration: duration(500) })
    return
  }
  const outside = !visibleItems.value.some((item) => keyOfItem(item) === id && item.type === 'point')
  instance.easeTo({
    center: found.position,
    zoom: outside && clustering.value ? Math.max(instance.getZoom(), settings.value.clientMaxZoom + 1) : instance.getZoom(),
    duration: duration(500),
  })
}

watch(selected, (id, previous) => {
  if (awaiting !== id) awaiting = undefined
  if (id === undefined) {
    pickedFeature.value = undefined
    pickedItem.value = undefined
    pickedKey.value = undefined
    waitingKey = undefined
    if (previous !== undefined) emit('clear', { previous: lastRecord })
    lastRecord = undefined
  } else if (!viaCluster) {
    cluster.value = undefined
    groupState.value = undefined
  }
  viaCluster = false
  scene?.look()
  scene?.markSelected(pickedItem.value?.tiles ? pickedItem.value.id : id, pickedItem.value)
  emitState()
  if (id === undefined || id === previous) return
  const initial = !scene && previous === undefined
  if (!byId.value.has(id) && pickedKey.value !== id) {
    // A tile feature is looked for in what is drawn and given up on when the map is idle; one of a `features` or `live` layer is waited for until the page passes it.
    if (isTileKey(id)) armAwaiting(id)
    else if (absentFromLoadedLayer(id)) selectionNotFound(id)
    else waitingKey = id
    return
  }
  selectionFound(id, initial)
}, { immediate: true })

// A selection made before its feature arrived is completed when the layer's features are replaced, or given up on when they arrive without it.
watch(byId, () => {
  if (waitingKey === undefined || selected.value !== waitingKey) return
  const id = waitingKey
  if (byId.value.has(id)) {
    waitingKey = undefined
    selectionFound(id, false)
  } else if (absentFromLoadedLayer(id)) selectionNotFound(id)
})

// A tile layer added or switched on after the selection was restored is searched for it; one removed or switched off again before it drew is waited for as before.
watch(tileLayerIds, () => {
  const key = waitingKey ?? awaiting
  if (key === undefined || selected.value !== key) return
  if (isTileKey(key)) {
    if (waitingKey !== undefined) armAwaiting(key)
  } else if (awaiting !== undefined) {
    waitingKey = awaiting
    awaiting = undefined
  }
})

watch(visible, () => emitState())

function activate(item: SceneItem, via: 'pointer' | 'keyboard' | 'list', details = false) {
  if (item.type === 'group') {
    const group = groups.value.find((entry) => entry.id === item.groupId)
    if (group) openGroup(group, via === 'keyboard')
    return
  }
  if (item.type === 'cluster') {
    void (details ? openCluster(item, via === 'keyboard') : expandCluster(item, via === 'keyboard'))
    return
  }
  const key = keyOfItem(item)
  if (key === undefined) return
  if (selected.value === key) {
    selected.value = undefined
    return
  }
  source = via
  pickedItem.value = item
  pickedFeature.value = byId.value.has(key) ? undefined : item.feature
  pickedKey.value = key
  pickedLayer.value = item.layerId
  selected.value = key
  void nextTick(() => panel.value?.focus())
}

const maxZoomOf = (item: SceneItem) => (item.tiles ? settings.value.tileMaxZoom : settings.value.clientMaxZoom + 1)

/** A click on a cluster zooms to where it splits; when it cannot split any further the details open instead (MAP-205). */
async function expandCluster(item: SceneItem, focusPanel: boolean) {
  const instance = map.value
  if (!instance || !scene) return
  const target = Math.min(await scene.clusterZoom(item), maxZoomOf(item))
  if (target <= instance.getZoom() + 0.01) return openCluster(item, focusPanel)
  pendingNearest = [item.lng, item.lat]
  cluster.value = undefined
  instance.easeTo({ center: [item.lng, item.lat], zoom: target, duration: duration(600) })
  announce(fill(text.value.zoomed, { count: item.count }))
  offerPlaces(item)
}

/** After a click zoomed into a cluster, a button opens its places for a few seconds: the way to them for a touch screen, where there is no Shift. */
const offered = shallowRef<SceneItem>()
let offerTimer: ReturnType<typeof setTimeout> | undefined
function offerPlaces(item: SceneItem | undefined) {
  if (offerTimer) clearTimeout(offerTimer)
  offered.value = item
  if (item) offerTimer = setTimeout(() => (offered.value = undefined), 8000)
}

/** What an area action needs about a cluster: its members' hull and extent when they are known, else the grid cell it occupies. */
function areaOf(item: SceneItem, positions: readonly Position[]): MapAreaContext {
  const hull = convexHull(positions)
  // The cell is that of the zoom the cluster was drawn at, which a click that zoomed has since left.
  const zoom = item.zoom ?? map.value?.getZoom() ?? view.value?.zoom ?? 0
  const tile = item.tiles ? tileSpecs.value.find((spec) => spec.id === item.sourceId) : undefined
  const radius = tile ? tileRadiusOf(tile) : settings.value.radius
  if (hull) return { count: item.count, bbox: bboxOfPositions(hull)!.map((n) => round(n)) as Bbox, shape: { type: 'Polygon', coordinates: [hull] }, center: [item.lng, item.lat] }
  const cell = clusterCell([item.lng, item.lat], zoom, radius)
  return { count: item.count, bbox: cell, shape: bboxToPolygon(cell), center: [item.lng, item.lat] }
}

function clusterEvent(state: ClusterState): MapClusterEvent {
  const { item } = state
  return {
    ...areaOf(item, state.positions.length >= (item.leaves ?? item.count) ? state.positions : []),
    layer: layerOf(item.layerId),
    layerCounts: item.layerCounts,
    members: state.members.map((member) => {
      const own = byId.value.get(member.id)
      return { id: own?.recordId ?? member.id, title: member.label, layerId: own?.layerId ?? item.layerId }
    }),
    zoom: item.zoom ?? map.value?.getZoom() ?? 0,
  }
}

async function openCluster(item: SceneItem, focusPanel: boolean) {
  selected.value = undefined
  groupState.value = undefined
  listOpen.value = false
  offerPlaces(undefined)
  const state: ClusterState = { item, members: item.members ?? [], shown: CLUSTER_PAGE, positions: [], more: item.clusterId !== undefined, loading: false }
  cluster.value = state
  announce(clusterName(item))
  if (item.clusterId !== undefined) await loadMore(CLUSTER_FETCH)
  if (cluster.value?.item.key === item.key) emit('selectcluster', clusterEvent(cluster.value))
  if (focusPanel) await nextTick(() => panel.value?.focus())
}

async function loadMore(limit = CLUSTER_MORE) {
  const state = cluster.value
  const instance = scene
  if (!state || !instance || state.item.clusterId === undefined || state.loading) return
  const { item } = state
  state.loading = true
  const leaves = await instance.clusterLeaves(item.sourceId, item.clusterId!, limit, state.members.length)
  if (cluster.value?.item.key !== item.key) return
  state.members.push(...leaves.map((leaf) => ({ id: leaf.id, label: leaf.id.startsWith('group:') ? groupLabel(leaf.id.slice(6)) : (byId.value.get(leaf.id)?.label ?? leaf.id) })))
  for (const leaf of leaves) {
    const position = leaf.position ?? byId.value.get(leaf.id)?.position
    if (position) state.positions.push(position)
  }
  state.more = state.members.length < (item.leaves ?? item.count) && leaves.length > 0
  state.loading = false
}

/** The list shows 25 places at a time; the next page comes from what was read, and from the cluster when that is used up. */
async function showMoreMembers() {
  const state = cluster.value
  if (!state) return
  if (state.shown + CLUSTER_PAGE > state.members.length && state.more) await loadMore(CLUSTER_MORE)
  state.shown = Math.min(state.shown + CLUSTER_PAGE, state.members.length)
}

/** A closed group inside a cluster is listed as one row, named like the group's row in the list. */
function groupLabel(groupId: string) {
  const group = groups.value.find((entry) => entry.id === groupId)
  return fill(text.value.groupHere, { count: group ? membersFor(group).length : 0 })
}

function chooseMember(member: ClusterMember) {
  const state = cluster.value
  if (!state) return
  if (member.id.startsWith('group:')) {
    const group = groups.value.find((entry) => entry.id === member.id.slice(6))
    if (group) openGroup(group, true)
    return
  }
  viaCluster = true
  const own = byId.value.get(member.id)
  const key = own ? member.id : state.item.tiles && layered.value && state.item.layerId ? layerKey(state.item.layerId, member.id) : member.id
  if (selected.value === key) {
    selected.value = undefined
    return
  }
  source = 'list'
  pickedItem.value = undefined
  pickedKey.value = key
  pickedLayer.value = state.item.layerId
  pickedFeature.value = own ? undefined : { id: member.id, label: member.label, lng: state.item.lng, lat: state.item.lat, kind: tileKind(state.item), initial: undefined }
  selected.value = key
}

const tileKind = (item: SceneItem) => tileSpecs.value.find((tile) => tile.id === item.sourceId)?.kind

async function zoomIntoCluster() {
  const state = cluster.value
  const instance = map.value
  if (!state || !instance || !scene) return
  const { item } = state
  pendingNearest = [item.lng, item.lat]
  const zoom = await scene.clusterZoom(item)
  instance.easeTo({ center: [item.lng, item.lat], zoom: Math.min(zoom, maxZoomOf(item)), duration: duration(500) })
  cluster.value = undefined
}

function backToCluster() {
  selected.value = undefined
  void nextTick(() => panel.value?.focus())
}

function openGroup(group: MapGroup, focusPanel = true) {
  selected.value = undefined
  cluster.value = undefined
  listOpen.value = false
  const features = membersFor(group)
  const members = features.map(recordOf)
  const parent = group.parent ? members.find((member) => member.id === group.parent) : undefined
  const positions = members.flatMap((member) => (member.geometry.type === 'Point' ? [member.geometry.coordinates] : []))
  const centre = positions[0] ?? ([0, 0] as Position)
  const box = bboxOfPositions(positions) ?? ([centre[0], centre[1], centre[0], centre[1]] as Bbox)
  const context: MapAreaContext = { count: members.length, bbox: box, shape: bboxToPolygon(box), center: [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2] }
  groupState.value = { group, members, parent, context }
  announce(fill(text.value.groupHere, { count: members.length }))
  emit('selectgroup', { group, members, parent, ...context })
  if (focusPanel) void nextTick(() => panel.value?.focus())
}

function selectById(id: string) {
  const found = byId.value.get(id) ?? byRecord.value.get(id)?.[0]
  if (!found) return
  viaCluster = true
  source = 'list'
  pickedItem.value = undefined
  selected.value = found.id
}

function onProxyKey(event: KeyboardEvent) {
  const items = focusable.value
  if (!items.length) return
  const index = Math.max(0, items.findIndex((item) => item.key === activeItem.value?.key))
  const targets: Record<string, SceneItem | undefined> = {
    ArrowRight: items[index + 1],
    ArrowDown: items[index + 1],
    ArrowLeft: items[index - 1],
    ArrowUp: items[index - 1],
    Home: items[0],
    End: items[items.length - 1],
  }
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    if (activeItem.value && props.selectable) activate(activeItem.value, 'keyboard', event.shiftKey)
    return
  }
  if (!(event.key in targets)) return
  event.preventDefault()
  const target = targets[event.key]
  if (target) rovingKey.value = target.key
}

/** Every feature the page holds, live ones included: all are listed and all can be chosen (MAP-506). */
const allFeatures = computed(() => [...features.value, ...compiled.value.live.flatMap((live) => live.features)])
const placeLimit = computed(() => Math.max(1, props.listLimit))
const searchable = computed(() => !layered.value)
const places = computed<{ rows: Row[]; total: number; inClusters: number }>(() => {
  if (!listOpen.value) return { rows: [], total: 0, inClusters: 0 }
  const term = query.value.trim()
  const rows: Row[] = []
  let total = 0
  const own = allFeatures.value
  if (own.length) {
    let found: SceneFeature[]
    if (term && searchable.value) {
      const matched = matchFeatures(own, term, placeLimit.value)
      found = matched.items
      total += matched.total
    } else {
      const current = view.value
      const inside = current ? own.filter((feature) => inBbox(feature.position, current.bounds)) : own
      total += inside.length
      found = current ? inside.sort((a, b) => distance2(a.position, current.center) - distance2(b.position, current.center)).slice(0, placeLimit.value) : inside.slice(0, placeLimit.value)
    }
    for (const feature of found) rows.push({ key: `f:${feature.id}`, label: feature.label, id: feature.id, feature: feature.source })
  }
  let inClusters = 0
  if (tileSpecs.value.length) {
    const needle = term.toLowerCase()
    const records = visibleItems.value.filter((item) => item.tiles && item.type !== 'cluster' && (!term || !searchable.value || item.label.toLowerCase().includes(needle)))
    inClusters = visibleItems.value.filter((item) => item.tiles && item.type === 'cluster').reduce((sum, item) => sum + item.count, 0)
    total += records.length
    for (const item of records.slice(0, placeLimit.value)) rows.push({ key: item.key, label: item.label, id: keyOfItem(item), item, feature: item.feature })
  }
  const current = view.value
  for (const group of groups.value) {
    const members = membersFor(group)
    if (members.some((feature) => !current || inBbox(feature.position, current.bounds))) rows.push({ key: `g:${group.id}`, label: fill(text.value.groupHere, { count: members.length }), group })
  }
  return { rows: rows.slice(0, placeLimit.value), total, inClusters }
})
const placesSummary = computed(() => fill(query.value.trim() && searchable.value ? text.value.matches : text.value.inView, { shown: places.value.rows.length, total: places.value.total }))
const placesNote = computed(() => (places.value.inClusters ? fill(text.value.inClusters, { count: places.value.inClusters }) : undefined))
const placesCount = computed(() => {
  const current = view.value
  const own = current ? allFeatures.value.filter((feature) => inBbox(feature.position, current.bounds)).length : allFeatures.value.length
  return own + visibleItems.value.filter((item) => item.tiles && item.type !== 'cluster').length
})

function chooseRow(row: Row) {
  if (row.group) {
    openGroup(row.group, true)
    return
  }
  if (row.id === undefined) return
  source = 'list'
  pickedItem.value = row.item
  pickedFeature.value = byId.value.has(row.id) ? undefined : row.feature
  pickedKey.value = row.id
  pickedLayer.value = row.item?.layerId
  selected.value = row.id
  listOpen.value = false
  void nextTick(() => (panel.value ?? listToggle.value?.querySelector('button'))?.focus())
}

const showDetail = computed(() => !!selectedFeature.value && (!!slots.detail || layered.value))
const panelMode = computed<'detail' | 'cluster' | 'group' | undefined>(() => {
  if (showDetail.value) return 'detail'
  if (groupState.value) return 'group'
  return cluster.value ? 'cluster' : undefined
})
const panelLabel = computed(() => {
  if (panelMode.value === 'detail') return selectedFeature.value?.label
  if (panelMode.value === 'group') return fill(text.value.groupHere, { count: groupState.value!.members.length })
  return cluster.value ? clusterName(cluster.value.item) : undefined
})
const partial = computed(() => {
  const state = cluster.value
  return state && !state.more && state.members.length < (state.item.leaves ?? state.item.count) ? text.value.clusterPartial : undefined
})
const clusterLayers = computed(() => Object.entries(cluster.value?.item.layerCounts ?? {}).sort((a, b) => b[1] - a[1]).map(([id, count]) => ({ id, title: layerTitle(id), count })))

function close() {
  const hadFocus = !!panel.value && panel.value.contains(document.activeElement)
  selected.value = undefined
  cluster.value = undefined
  groupState.value = undefined
  if (hadFocus) void nextTick(() => (proxy.value?.tabIndex === 0 ? proxy.value : listToggle.value?.querySelector('button'))?.focus())
}

function onEscape() {
  if (listOpen.value) {
    listOpen.value = false
    listToggle.value?.querySelector('button')?.focus()
  } else if (selected.value !== undefined || cluster.value || groupState.value) close()
}

// Tile layers whose first zoom level has not been reached draw nothing: say so once for all of them, and offer the zoom that reveals the first.
const zoomNote = computed(() => {
  const zoom = view.value?.zoom
  const notice = zoom === undefined ? undefined : zoomNotice(tileSpecs.value, zoom, layerTitle)
  if (!notice) return undefined
  const layers = layersPhrase(notice.titles, props.locale, (count) => fill(text.value.moreLayers, { count }))
  return { text: fill(text.value.zoomToLayers, { layers }), minzoom: notice.minzoom }
})
function zoomToNote(minzoom: number) {
  map.value?.easeTo({ zoom: minzoom, duration: duration(600) })
}

const nothingOn = computed(() => layered.value && compiled.value.layers.length === 0)
const areaEmpty = computed(() => {
  const shape = areaGeometry.value
  if (!shape || !view.value) return false
  const polygons = shape.type === 'Polygon' ? [shape.coordinates] : shape.coordinates
  const inside = (position: Position) => polygons.some((rings) => inPolygon(position, { type: 'Polygon', coordinates: rings }))
  return !features.value.some((feature) => inside(feature.position)) && !visibleItems.value.some((item) => inside([item.lng, item.lat]))
})
watch(areaEmpty, (empty) => empty && announce(text.value.noneInArea))

/** Everything drawn in the view, with its screen position and the pixels its marker covers: records, and clusters with their count. */
function featuresInView(): MapInView[] {
  const instance = map.value
  if (!instance) return []
  const scale = markerScale(settings.value.marker)
  return visibleItems.value.map((item) => {
    const { x, y } = instance.project([item.lng, item.lat])
    const dot = settings.value.marker.shape === 'dot'
    const width = (dot ? 16 : pinWidth) * scale
    const height = (dot ? 16 : pinHeight + (item.extra ?? 0)) * scale
    const own = item.id === undefined ? undefined : byId.value.get(item.id)
    return {
      key: keyOfItem(item),
      layerId: item.layerId,
      id: own?.recordId ?? item.id,
      title: labelOfItem(item),
      type: item.type,
      count: item.count,
      position: [item.lng, item.lat] as Position,
      screen: { x, y },
      box: { x: x - width / 2, y: dot ? y - height / 2 : y + 8 * scale - height, width, height },
    }
  })
}

/** Selects a feature by layer and record id; false when it is not known, which for tile features means not drawn yet. */
function selectFeature(layerId: string, id: string): boolean {
  const key = layered.value ? layerKey(layerId, id) : id
  const drawn = visibleItems.value.find((item) => item.type !== 'cluster' && keyOfItem(item) === key)
  if (!byId.value.has(key) && !drawn) return false
  if (drawn && !byId.value.has(key)) {
    pickedItem.value = drawn
    pickedFeature.value = drawn.feature
    pickedKey.value = key
    pickedLayer.value = drawn.layerId
  }
  source = 'api'
  selected.value = key
  return true
}

function fitTo(bbox: Bbox) {
  map.value?.fitBounds([[bbox[0], bbox[1]], [bbox[2], bbox[3]]], { padding: 40, maxZoom: 15, duration: duration(1000) })
}

function flyTo(target: { center: Position; zoom?: number }) {
  map.value?.easeTo({ center: target.center, ...(target.zoom !== undefined ? { zoom: target.zoom } : {}), duration: duration(1000) })
}

defineExpose({
  /** The MapLibre `Map`, once created, for tools that draw on it. */
  map,
  featuresInView,
  select: selectFeature,
  clearSelection: () => {
    selected.value = undefined
  },
  fitTo,
  flyTo,
  /** Rings the given selection keys on the map, from a search or a list row; an empty list removes them. */
  highlight: (ids: readonly string[]) => {
    highlighted.value = ids
  },
  setLayerVisibility: (ids: string[]) => {
    visible.value = ids
  },
  /** Replaces the features of a `features` or `live` layer, as a page that does not rebuild its `layers` array would; the layer's own array applies again when the page passes `layers` again. */
  setFeatures: (layerId: string, list: readonly MapFeatureInput[]) => {
    featureOverrides.value = new Map(featureOverrides.value).set(layerId, list)
  },
  /** Shows an area given as WKT, or removes it with undefined; the `shape` prop applies again when it changes. */
  setArea: (wkt: string | undefined) => {
    areaOverride.value = { wkt }
  },
})

onBeforeUnmount(() => {
  if (frame) cancelAnimationFrame(frame)
  if (stateTimer) clearTimeout(stateTimer)
  scene?.destroy()
  chips.value?.hover.remove()
  chips.value?.selected.remove()
})
</script>

<template>
  <div
    ref="root"
    role="region"
    :aria-label="text.map"
    class="map-core relative isolate h-full min-h-80 w-full overflow-hidden rounded-control border border-line bg-surface-muted"
    @keydown.esc="onEscape"
  >
    <!-- Inline, not a utility: MapLibre puts `.maplibregl-map { position: relative }` on this element from an unlayered stylesheet, which beats a layered utility and collapses the map to no height. -->
    <div
      ref="canvas"
      style="position: absolute; inset: 0"
    />

    <p
      v-if="status === 'loading'"
      role="status"
      class="absolute inset-0 flex items-center justify-center text-body text-ink-muted"
    >
      {{ text.loading }}
    </p>
    <p
      v-else-if="status === 'error'"
      role="alert"
      class="absolute inset-x-0 top-1/2 -translate-y-1/2 px-4 text-center text-body text-ink-muted"
    >
      {{ text.loadError }}
    </p>

    <p
      :id="hintId"
      class="sr-only"
    >
      {{ text.keyboard }}
    </p>
    <p
      role="status"
      class="sr-only"
    >
      {{ announcement }}
    </p>

    <!-- The pins are drawn on the canvas, so this is their keyboard route: one tab stop that names the active pin through aria-activedescendant. -->
    <div
      v-if="selectable"
      :id="proxyId"
      ref="proxy"
      role="listbox"
      :aria-label="text.list"
      :aria-describedby="hintId"
      :aria-activedescendant="activeItem ? optionId(activeItem) : undefined"
      :tabindex="focusable.length ? 0 : -1"
      class="sr-only"
      @keydown="onProxyKey"
      @focus="proxyFocused = true"
      @blur="proxyFocused = false"
    >
      <div
        v-for="item in focusable"
        :id="optionId(item)"
        :key="item.key"
        role="option"
        :aria-selected="keyOfItem(item) !== undefined && keyOfItem(item) === selected"
      >
        {{ labelOfItem(item) }}
      </div>
    </div>

    <Teleport
      v-if="chips && transient"
      :to="chips.hoverElement"
    >
      <span
        aria-hidden="true"
        class="whitespace-nowrap rounded-inner border border-line bg-surface px-1.5 text-caption text-ink"
      >{{ transient.label }}</span>
    </Teleport>
    <Teleport
      v-if="chips && selectedPin"
      :to="chips.selectedElement"
    >
      <span
        aria-hidden="true"
        class="whitespace-nowrap rounded-inner border border-line bg-surface px-1.5 text-caption text-ink"
      >{{ selectedPin.label }}</span>
    </Teleport>

    <!-- One column, so the list opens below the toolbar row and below whatever the page put in it, such as an open filter panel. -->
    <div
      v-if="showList || $slots.toolbar"
      class="pointer-events-none absolute bottom-8 left-3 top-3 z-20 flex w-[calc(100%-4.5rem)] flex-col items-start gap-2"
    >
      <div class="pointer-events-auto flex max-w-full flex-wrap items-start gap-2">
        <span
          v-if="showList"
          ref="listToggle"
          class="inline-flex"
        >
          <Button
            size="sm"
            :aria-expanded="listOpen"
            :aria-controls="listId"
            @click="listOpen = !listOpen"
          >
            {{ text.list }} ({{ placesCount }})
          </Button>
        </span>
        <slot name="toolbar" />
      </div>
      <MapPlaces
        v-if="listOpen"
        :id="listId"
        v-model:query="query"
        :rows="places.rows"
        :summary="placesSummary"
        :search-label="text.search"
        :searchable="searchable"
        :note="placesNote"
        :empty="query.trim() && searchable ? text.noMatches : text.noneInView"
        :selected="selected"
        @choose="chooseRow($event as Row)"
      >
        <template
          v-if="$slots.header"
          #header
        >
          <slot name="header" />
        </template>
      </MapPlaces>
    </div>

    <!-- A live region has to exist before its text does, or a screen reader may not announce it: the container is always there, empty until there is something to say. -->
    <div
      role="status"
      :class="[
        'pointer-events-none absolute left-3 z-10 flex max-w-[calc(100%-4.5rem)] flex-col items-start gap-1 text-body-sm sm:left-1/2 sm:top-3 sm:max-w-[calc(100%-8rem)] sm:-translate-x-1/2 sm:items-center',
        // Below the toolbar row on a phone, where the two would meet; at the top when there is no toolbar.
        showList || $slots.toolbar ? 'top-14' : 'top-3',
      ]"
    >
      <slot name="status" />
      <div
        v-if="nothingOn"
        class="rounded-control border border-line bg-surface px-3 py-1.5 text-ink"
      >
        <slot name="empty">
          {{ text.nothingOn }}
        </slot>
      </div>
      <div
        v-if="zoomNote"
        class="pointer-events-auto flex max-w-full items-center gap-2 rounded-control border border-line bg-surface px-3 py-1.5 text-ink"
      >
        <span class="min-w-0">{{ zoomNote.text }}</span>
        <Button
          class="shrink-0"
          size="xs"
          @click="zoomToNote(zoomNote.minzoom)"
        >
          {{ text.zoomIn }}
        </Button>
      </div>
      <div
        v-if="offered"
        class="pointer-events-auto rounded-control border border-line bg-surface px-3 py-1.5 text-ink"
      >
        <Button
          size="xs"
          @click="openCluster(offered!, true)"
        >
          {{ fill(text.showPlaces, { count: offered.count }) }}
        </Button>
      </div>
      <div
        v-if="areaEmpty"
        class="rounded-control border border-line bg-surface px-3 py-1.5 text-ink"
      >
        {{ text.noneInArea }}
      </div>
    </div>


    <div
      v-if="drawLegend && !(compact && panelMode)"
      class="absolute bottom-8 right-3 z-10 max-w-[calc(100%-1.5rem)] rounded-control border border-line bg-surface px-2.5 py-1.5 text-body-sm text-ink"
    >
      <slot name="legend">
        <ul class="flex flex-col gap-1">
          <li
            v-for="item in legendKinds"
            :key="item.kind"
            class="flex items-center gap-2"
          >
            <span
              class="size-3 shrink-0 rounded-full border border-ink"
              :style="{ background: item.color }"
              aria-hidden="true"
            />{{ item.label }}
          </li>
        </ul>
      </slot>
    </div>

    <aside
      v-if="panelMode"
      ref="panel"
      role="dialog"
      aria-modal="false"
      tabindex="-1"
      :aria-label="panelLabel"
      :class="[
        'absolute z-20 overflow-auto border border-line bg-surface p-4 outline-none',
        compact
          ? 'inset-x-0 bottom-7 max-h-[70%] rounded-t-control border-x-0'
          : 'bottom-3 left-3 max-h-[calc(100%-1.5rem)] w-80 max-w-[calc(100%-1.5rem)] rounded-control',
      ]"
    >
      <button
        type="button"
        :aria-label="text.close"
        :title="text.close"
        :class="['absolute right-2 top-2 inline-flex size-9 items-center justify-center rounded-control text-ink hover:bg-surface-muted', focusRing]"
        @click="close"
      >
        <X
          class="size-4"
          aria-hidden="true"
        />
      </button>
      <template v-if="panelMode === 'detail' && selectedFeature && selectedRecord">
        <Button
          v-if="cluster"
          size="xs"
          variant="ghost"
          class="mb-2 -ml-1.5"
          @click="backToCluster"
        >
          <template #leading>
            <ArrowLeft aria-hidden="true" />
          </template>
          {{ text.back }}
        </Button>
        <div class="pr-8">
          <slot
            name="detail"
            :point="selectedFeature"
            :feature="selectedFeature"
            :record="selectedRecord"
            :layer="selectedLayer"
            :close="close"
            :back="cluster ? backToCluster : undefined"
            :gone="gone"
          >
            <MapDefaultDetail
              :heading-id="headingId"
              :title="selectedRecord.title"
              :kind="selectedRecord.kind"
              :properties="selectedRecord.properties"
              :fields="detailFields"
            />
          </slot>
          <p
            v-if="gone"
            role="status"
            class="mt-2 text-body-sm text-ink-muted"
          >
            {{ text.noLongerReported }}
          </p>
          <div
            v-if="$slots.actions"
            class="mt-3 flex flex-wrap gap-2"
          >
            <slot
              name="actions"
              :feature="selectedFeature"
              :record="selectedRecord"
              :layer="selectedLayer"
              :close="close"
            />
          </div>
        </div>
      </template>
      <template v-else-if="panelMode === 'group' && groupState">
        <slot
          name="group"
          :group="groupState.group"
          :members="groupState.members"
          :parent="groupState.parent"
          v-bind="groupState.context"
          :close="close"
          :select="selectById"
        >
          <h3 class="mb-3 pr-8 text-ui font-bold">
            {{ panelLabel }}
          </h3>
          <ul class="-mx-1 max-h-64 divide-y divide-line overflow-auto">
            <li
              v-for="member in groupState.members"
              :key="member.layerId + member.id"
            >
              <button
                type="button"
                :class="['block w-full rounded-inner px-2 py-2 text-left text-body text-ink hover:bg-surface-muted pointer-coarse:min-h-touch', focusRing]"
                @click="selectById(member.layerId ? layerKey(member.layerId, member.id) : member.id)"
              >
                {{ member.title }}
              </button>
            </li>
          </ul>
        </slot>
      </template>
      <template v-else-if="cluster">
        <slot
          name="cluster"
          v-bind="clusterEvent(cluster)"
          :close="close"
        >
          <h3 class="mb-3 pr-8 text-ui font-bold">
            {{ panelLabel }}
          </h3>
          <template v-if="clusterLayers.length > 1">
            <p class="text-caption text-ink-muted">
              {{ text.perLayer }}
            </p>
            <ul class="mb-3 text-body-sm">
              <li
                v-for="entry in clusterLayers"
                :key="entry.id"
              >
                {{ entry.title }}: {{ entry.count }}
              </li>
            </ul>
          </template>
          <MapClusterList
            :members="cluster.members.slice(0, cluster.shown)"
            :zoom-label="text.zoomIn"
            :more-label="text.showMore"
            :partial="partial"
            :more="cluster.shown < cluster.members.length || cluster.more"
            :loading="cluster.loading"
            :selected="selected"
            @choose="chooseMember"
            @zoom="zoomIntoCluster"
            @more="showMoreMembers"
          />
        </slot>
      </template>
    </aside>
  </div>
</template>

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
import { configuredMapStyle, useElementWidth, useMapInstance } from '../../../utils/maps/useMapInstance'
import { distance2, inBbox, isShape, matchFeatures, sceneFeatures, unionBbox } from '../../../utils/maps/features'
import type { SceneFeature } from '../../../utils/maps/features'
import { closeKinds, pinColorOf } from '../../../utils/maps/kinds'
import { pinClusterRadius } from '../../../utils/maps/pinImage'
import { CLUSTER_MAX_ZOOM, createScene } from '../../../utils/maps/scene'
import type { Scene, SceneItem, TileSpec } from '../../../utils/maps/scene'
import type { Bbox, MapShapeGeometry, Position } from '../../../utils/maps/types'
import Button from '../../actions/Button/Button.vue'
import MapClusterList from './MapClusterList.vue'
import type { ClusterMember } from './MapClusterList.vue'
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
  /** Text of the button that opens the list of places, which is the screen-reader and keyboard alternative to the pins and works without WebGL. */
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
}

const props = withDefaults(
  defineProps<{
    /** Points to show, one pin each. Replace the array to change them; the map refits when the set of ids changes. Kept beside `features`, which takes points as well; the two are shown together. */
    points?: MapPoint[]
    /** Places to hold in the page: points, and lines or areas as GeoJSON geometries, all selectable and listed. Points cluster above `clusterAbove`. Pass a `shallowRef` array for thousands: it is read once per change, not tracked per item. */
    features?: MapFeature[]
    /** Vector-tile sources whose records the page never holds, such as geo-api's; the server clusters them and the map shows what the tiles contain. Replace the value to change sources. Their places can be chosen and listed while in view, but not searched. */
    tiles?: MapTileSource | MapTileSource[]
    /** URL of a MapLibre style JSON; the default is the style set once with `configureMap({ styleUrl })`, else a quiet greyscale vector style that needs no key. Changing it restyles the map in place. The style must serve glyphs for "Noto Sans Regular", which the numbers in the pins use. */
    styleUrl?: string
    /** Longitude and latitude the map starts at, used until `fitToData` moves it; defaults to South Tyrol. */
    center?: Position
    /** Zoom the map starts at, used until `fitToData` moves it. */
    zoom?: number
    /** Moves the view to show every point and shape of `points` and `features` when the map loads and whenever the set of ids changes; tile data is never fitted. */
    fitToData?: boolean
    /** Groups nearby points into numbered clusters once there are more points than this; `0` always clusters, `Infinity` never. Does not apply to `tiles`. */
    clusterAbove?: number
    /** Distance in pixels within which points merge into one cluster. The default is the diagonal of the pin (103), at which neighbouring pins and clusters do not overlap; a smaller radius shows more, overlapping pins. Does not apply to `tiles`, whose radius is `MapTileSource.clustering`. */
    clusterRadius?: number
    /** Colour, name and letter per `kind`, to choose the colours instead of taking the hash of the kind: `{ parking: { color: 'map-kind-1', label: 'Car park' } }`. Kinds it does not list keep the hash. Kinds with a `label` make a key to the pins when there is no `legend` slot. In development a warning names kinds shown together whose hues are within 30 degrees. */
    kinds?: MapKinds
    /** Pans to a place when it is selected, and zooms in far enough to leave its cluster when the selection comes from outside the pins. */
    centerOnSelect?: boolean
    /** Lets pins and shapes be focused and chosen; turn it off when the places are only context, as under a drawing tool. */
    selectable?: boolean
    /** Shows the button that opens the list of places. Keep it on unless the page next to the map lists them already and says so. */
    showList?: boolean
    /** Most places the list shows at once; the rest are reached by zooming or searching. */
    listLimit?: number
    /** Strings of the component; any key left out keeps its English default. Pass translations. */
    labels?: Partial<MapViewLabels>
    /** Strings of MapLibre's own zoom and attribution controls, keyed like MapLibre's `locale` option (`NavigationControl.ZoomIn`). */
    controlLabels?: Record<string, string>
  }>(),
  {
    points: () => [],
    features: () => [],
    tiles: undefined,
    styleUrl: undefined,
    center: () => [11.35, 46.5],
    zoom: 8,
    fitToData: true,
    clusterAbove: 20,
    clusterRadius: undefined,
    kinds: undefined,
    centerOnSelect: true,
    selectable: true,
    showList: true,
    listLimit: 50,
    labels: () => ({}),
    controlLabels: undefined,
  },
)

const emit = defineEmits<{
  /** The map is created and its style is loaded; the payload is the MapLibre `Map`, for tools that draw on it. */
  ready: [map: MapLibreMap]
  /** The visible area changed (pan, zoom, fit); the payload is west, south, east, north in degrees. */
  boundschange: [bounds: Bbox]
}>()

/** `id` of the selected place, or undefined. Choosing a pin, a shape or a list entry sets it; choosing the same one again, Escape and the close button clear it. Places of `tiles` can be selected from outside only once they have been in view. */
const selected = defineModel<string | undefined>('selected')

defineSlots<{
  /** Detail of the selected place, with the place and a function that closes the panel; `point` is the same object as `feature`, kept under its first name. A card over the map's bottom left, a bottom sheet when the map is narrow; without this slot a selection draws nothing but the pin or shape. */
  detail?: (props: { point: MapFeature; feature: MapFeature; close: () => void }) => unknown
  /** Key to the pins, drawn at the map's bottom right above the attribution; mark decorative parts `aria-hidden`. Without it, kinds with a `label` in `kinds` make the key. */
  legend?: () => unknown
  /** Extra controls in the top-left row beside the list button, such as drawing tools. */
  toolbar?: () => unknown
}>()

interface ClusterState {
  item: SceneItem
  members: ClusterMember[]
  more: boolean
  loading: boolean
}

interface Row extends PlaceRow {
  item?: SceneItem
  feature?: MapFeature
}

const CLUSTER_PAGE = 25
const MAX_FOCUSABLE = 150

const text = computed<MapViewLabels>(() => ({
  map: 'Map',
  list: 'Places',
  cluster: '{count} places',
  close: 'Close details',
  loading: 'Loading map',
  loadError: 'The map could not be loaded.',
  keyboard: 'Places on the map. Use the arrow keys to move between them, Enter to choose, Escape to clear.',
  search: 'Search places',
  inView: '{shown} of {total} places in view',
  matches: '{shown} of {total} places match',
  noneInView: 'No places in view. Zoom out or search.',
  noMatches: 'No place matches.',
  zoomIn: 'Zoom in',
  back: 'Back to the list',
  showMore: 'Show more',
  clusterPartial: 'This list shows only some of the places. Zoom in to see them all.',
  chosen: '{label} selected',
  ...props.labels,
}))
const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = values[key]
    return value === undefined ? match : typeof value === 'number' ? new Intl.NumberFormat().format(value) : value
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
const width = useElementWidth(root)
const compact = computed(() => width.value > 0 && width.value < 560)
const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
const duration = (ms: number) => (reducedMotion.value ? 0 : ms)

const styleUrl = computed(() => props.styleUrl ?? configuredMapStyle())
const { map, maplibre, status, onStyleLoad, setStyle } = useMapInstance(canvas, () => ({
  style: styleUrl.value,
  center: props.center,
  zoom: props.zoom,
  locale: props.controlLabels,
}))
defineExpose({ map })

const features = computed(() => sceneFeatures([...toRaw(props.points), ...toRaw(props.features)]))
const byId = computed(() => new Map(features.value.map((feature) => [feature.id, feature])))
const clustering = computed(() => features.value.filter((feature) => !feature.isShape).length > props.clusterAbove)
const tileSpecs = computed<TileSpec[]>(() => {
  const list = Array.isArray(props.tiles) ? props.tiles : props.tiles ? [props.tiles] : []
  return list.map((tile, index) => ({ ...tile, id: `mapview-tiles-${index}`, idProperty: tile.idProperty ?? 'id' }))
})

// A place chosen from tiles is known only from what was drawn or listed when it was chosen.
const pickedItem = shallowRef<SceneItem>()
const pickedFeature = shallowRef<MapFeature>()
const selectedFeature = computed(() => {
  const id = selected.value
  if (id === undefined) return undefined
  return byId.value.get(id)?.source ?? (pickedFeature.value?.id === id ? pickedFeature.value : undefined)
})

let scene: Scene | undefined
const visible = shallowRef<SceneItem[]>([])
const view = ref<{ bounds: Bbox; center: Position }>()
const hovered = shallowRef<SceneItem>()
const rovingKey = ref<string>()
const proxyFocused = ref(false)
const cluster = ref<ClusterState>()
const listOpen = ref(false)
const query = ref('')
const announcement = ref('')
const chips = shallowRef<{ hover: Marker; selected: Marker; hoverElement: HTMLElement; selectedElement: HTMLElement }>()
let pendingNearest: Position | undefined
let viaCluster = false
let fitted = ''
let frame = 0

const sceneOptions = () => ({
  features: features.value,
  clustering: clustering.value,
  clusterRadius: props.clusterRadius ?? pinClusterRadius,
  kinds: props.kinds,
  tiles: tileSpecs.value,
  activeKind: selectedFeature.value?.kind,
  activeId: selected.value,
  interactive: props.selectable,
})

// West to east, then north to south: the order the arrow keys walk. Past the cap the ones nearest the middle stay.
const focusable = computed(() => {
  let items = visible.value
  const middle = view.value?.center
  if (items.length > MAX_FOCUSABLE && middle) items = [...items].sort((a, b) => distance2([a.lng, a.lat], middle) - distance2([b.lng, b.lat], middle)).slice(0, MAX_FOCUSABLE)
  return [...items].sort((a, b) => a.lng - b.lng || b.lat - a.lat)
})
const labelOfItem = (item: SceneItem) => (item.type === 'cluster' ? fill(text.value.cluster, { count: item.count }) : item.label)
const activeItem = computed(() => {
  const items = focusable.value
  return items.find((item) => item.key === rovingKey.value) ?? items.find((item) => item.id !== undefined && item.id === selected.value) ?? items[0]
})
const optionId = (item: SceneItem) => `${proxyId}-${focusable.value.indexOf(item)}`

function refresh() {
  if (!scene) return
  visible.value = scene.inView()
  if (pendingNearest) {
    const [lng, lat] = pendingNearest
    pendingNearest = undefined
    const nearest = [...visible.value].sort((a, b) => distance2([a.lng, a.lat], [lng, lat]) - distance2([b.lng, b.lat], [lng, lat]))[0]
    if (nearest) rovingKey.value = nearest.key
  }
}

function schedule() {
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    refresh()
  })
}

function fit(animate: boolean) {
  const instance = map.value
  const box = unionBbox(features.value)
  const signature = features.value.map((feature) => feature.id).join('|')
  if (!props.fitToData || !instance || !box || signature === fitted) return
  fitted = signature
  instance.fitBounds([[box[0], box[1]], [box[2], box[3]]], { padding: { top: 90, right: 50, bottom: 30, left: 50 }, maxZoom: 14, duration: animate ? duration(400) : 0 })
}

function readView(instance: MapLibreMap): Bbox {
  const bounds = instance.getBounds()
  const box: Bbox = [bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth()]
  const center = instance.getCenter()
  view.value = { bounds: box, center: [center.lng, center.lat] }
  return box
}

function placeChip(marker: Marker | undefined, item: SceneItem | undefined) {
  const instance = map.value
  if (!marker || !instance) return
  if (item) marker.setLngLat([item.lng, item.lat]).addTo(instance)
  else marker.remove()
}

onStyleLoad((instance, module) => {
  if (!scene) {
    scene = createScene(
      instance,
      sceneOptions,
      {
        pick: (item) => {
          rovingKey.value = item.key
          activate(item, false)
        },
        hover: (item) => {
          hovered.value = item
        },
      },
      canvas.value!,
    )
    const element = () => Object.assign(document.createElement('div'), { style: 'pointer-events:none' })
    const [hoverElement, selectedElement] = [element(), element()]
    const marker = (el: HTMLElement) => new module.Marker({ element: el, anchor: 'top-left', offset: [36.5, -44] })
    chips.value = { hover: marker(hoverElement), selected: marker(selectedElement), hoverElement, selectedElement }
    instance.on('idle', schedule)
    instance.on('moveend', () => {
      schedule()
      emit('boundschange', readView(instance))
    })
    readView(instance)
    emit('ready', instance)
  }
  scene.install()
  fit(false)
  schedule()
})

watch([features, tileSpecs, clustering, () => props.kinds, () => props.clusterRadius], () => {
  scene?.sync()
  fit(true)
  schedule()
})
watch(styleUrl, (url) => setStyle(url))

const transient = computed(() => {
  const item = hovered.value ?? (proxyFocused.value ? activeItem.value : undefined)
  return item?.type === 'point' && item.id !== selected.value ? item : undefined
})
const selectedPin = computed(() => visible.value.find((item) => item.type === 'point' && item.id === selected.value))
watch(transient, (item) => placeChip(chips.value?.hover, item))
watch(selectedPin, (item) => placeChip(chips.value?.selected, item))

watch([activeItem, proxyFocused], () => {
  const item = proxyFocused.value ? activeItem.value : undefined
  scene?.ring(item && (item.type === 'point' || item.type === 'cluster') ? [item.lng, item.lat] : undefined)
  scene?.markFocused(item)
})

// Kinds shown together whose colours are alike are told apart by hue alone, which fails for many people.
const warned = new Set<string>()
watch(
  [features, tileSpecs, () => props.kinds],
  () => {
    if (typeof process === 'undefined' || process.env.NODE_ENV === 'production') return
    const kinds = new Set<string>()
    for (const { source } of features.value) if (source.kind) kinds.add(source.kind)
    for (const tile of tileSpecs.value) if (tile.kind) kinds.add(tile.kind)
    const colors = Object.fromEntries([...kinds].map((kind) => [kind, pinColorOf(kind, props.kinds, canvas.value)]))
    for (const [a, b] of closeKinds(colors)) {
      const key = [a, b].sort().join('|')
      if (warned.has(key)) continue
      warned.add(key)
      console.warn(`MapView: the kinds "${a}" and "${b}" have colours within 30 degrees of hue (${colors[a]}, ${colors[b]}). Name colours that differ more in the \`kinds\` prop, for example the map-kind-1 to map-kind-8 tokens.`)
    }
  },
  { immediate: true },
)

const legendKinds = computed(() =>
  Object.entries(props.kinds ?? {}).flatMap(([kind, style]) => (style.label ? [{ kind, label: style.label, color: pinColorOf(kind, props.kinds, canvas.value) }] : [])),
)

function announce(message: string) {
  announcement.value = ''
  void nextTick(() => (announcement.value = message))
}

watch(selected, (id, previous) => {
  if (id === undefined) {
    pickedFeature.value = undefined
    pickedItem.value = undefined
  } else if (!viaCluster) cluster.value = undefined
  viaCluster = false
  scene?.look()
  scene?.markSelected(id, pickedItem.value)
  if (id === undefined || id === previous) return
  const found = byId.value.get(id)
  announce(fill(text.value.chosen, { label: found?.label ?? pickedFeature.value?.label ?? id }))
  const instance = map.value
  if (!instance || !props.centerOnSelect) return
  if (!found) {
    if (pickedItem.value?.id === id) instance.easeTo({ center: [pickedItem.value.lng, pickedItem.value.lat], duration: duration(500) })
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
  const outside = !visible.value.some((item) => item.id === id && item.type === 'point')
  instance.easeTo({
    center: found.position,
    zoom: outside && clustering.value ? Math.max(instance.getZoom(), CLUSTER_MAX_ZOOM + 1) : instance.getZoom(),
    duration: duration(500),
  })
})

function activate(item: SceneItem, viaKeyboard: boolean) {
  if (item.type === 'cluster') {
    void openCluster(item, viaKeyboard)
    return
  }
  if (item.id === undefined) return
  if (selected.value === item.id) {
    selected.value = undefined
    return
  }
  pickedItem.value = item
  pickedFeature.value = byId.value.has(item.id) ? undefined : item.feature
  selected.value = item.id
}

async function openCluster(item: SceneItem, focusPanel: boolean) {
  selected.value = undefined
  listOpen.value = false
  const state: ClusterState = { item, members: item.members ?? [], more: item.clusterId !== undefined, loading: false }
  cluster.value = state
  announce(fill(text.value.cluster, { count: item.count }))
  if (item.clusterId !== undefined) await loadMore()
  if (focusPanel) await nextTick(() => panel.value?.focus())
}

async function loadMore() {
  const state = cluster.value
  const instance = scene
  if (!state || !instance || state.item.clusterId === undefined || state.loading) return
  const { item } = state
  state.loading = true
  const ids = await instance.clusterLeaves(item.clusterId!, CLUSTER_PAGE, state.members.length)
  if (cluster.value?.item.key !== item.key) return
  state.members.push(...ids.map((id) => ({ id, label: byId.value.get(id)?.label ?? id })))
  state.more = state.members.length < item.count && ids.length > 0
  state.loading = false
}

function chooseMember(member: ClusterMember) {
  const state = cluster.value
  if (!state) return
  viaCluster = true
  if (selected.value === member.id) {
    selected.value = undefined
    return
  }
  const own = byId.value.get(member.id)
  pickedItem.value = undefined
  pickedFeature.value = own
    ? undefined
    : { id: member.id, label: member.label, lng: state.item.lng, lat: state.item.lat, kind: tileKind(state.item), initial: undefined }
  selected.value = member.id
}

const tileKind = (item: SceneItem) => tileSpecs.value.find((tile) => tile.id === item.sourceId)?.kind

async function zoomIntoCluster() {
  const state = cluster.value
  const instance = map.value
  if (!state || !instance || !scene) return
  const { item } = state
  pendingNearest = [item.lng, item.lat]
  const zoom = await scene.clusterZoom(item)
  instance.easeTo({ center: [item.lng, item.lat], zoom: item.tiles ? zoom : Math.min(zoom, CLUSTER_MAX_ZOOM + 1), duration: duration(500) })
  cluster.value = undefined
}

function backToCluster() {
  selected.value = undefined
  void nextTick(() => panel.value?.focus())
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
    if (activeItem.value && props.selectable) activate(activeItem.value, true)
    return
  }
  if (!(event.key in targets)) return
  event.preventDefault()
  const target = targets[event.key]
  if (target) rovingKey.value = target.key
}

const placeLimit = computed(() => Math.max(1, props.listLimit))
const places = computed<{ rows: Row[]; total: number }>(() => {
  if (!listOpen.value) return { rows: [], total: 0 }
  const term = query.value.trim()
  const rows: Row[] = []
  let total = 0
  const own = features.value
  if (own.length) {
    let found: SceneFeature[]
    if (term) {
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
  if (tileSpecs.value.length) {
    const needle = term.toLowerCase()
    const drawn = visible.value.filter((item) => item.tiles && (!term || (item.type !== 'cluster' && item.label.toLowerCase().includes(needle))))
    total += drawn.length
    for (const item of drawn.slice(0, placeLimit.value)) rows.push({ key: item.key, label: labelOfItem(item), id: item.id, item, feature: item.feature })
  }
  return { rows: rows.slice(0, placeLimit.value), total }
})
const placesSummary = computed(() =>
  fill(query.value.trim() ? text.value.matches : text.value.inView, { shown: places.value.rows.length, total: places.value.total }),
)
const placesCount = computed(() => features.value.length + (tileSpecs.value.length ? visible.value.filter((item) => item.tiles).length : 0))

function chooseRow(row: Row) {
  if (row.item?.type === 'cluster') {
    void openCluster(row.item, true)
    return
  }
  if (row.id === undefined) return
  pickedItem.value = row.item
  pickedFeature.value = byId.value.has(row.id) ? undefined : row.feature
  selected.value = row.id
  listOpen.value = false
  void nextTick(() => (panel.value ?? listToggle.value?.querySelector('button'))?.focus())
}

const panelMode = computed<'detail' | 'cluster' | undefined>(() => {
  if (selectedFeature.value && slots.detail) return 'detail'
  return cluster.value ? 'cluster' : undefined
})
const panelLabel = computed(() =>
  panelMode.value === 'detail' ? selectedFeature.value?.label : cluster.value ? fill(text.value.cluster, { count: cluster.value.item.count }) : undefined,
)
const partial = computed(() => {
  const state = cluster.value
  return state && !state.more && state.members.length < state.item.count ? text.value.clusterPartial : undefined
})

function close() {
  const hadFocus = !!panel.value && panel.value.contains(document.activeElement)
  selected.value = undefined
  cluster.value = undefined
  if (hadFocus) void nextTick(() => (proxy.value?.tabIndex === 0 ? proxy.value : listToggle.value?.querySelector('button'))?.focus())
}

function onEscape() {
  if (listOpen.value) {
    listOpen.value = false
    listToggle.value?.querySelector('button')?.focus()
  } else if (selected.value !== undefined || cluster.value) close()
}

onBeforeUnmount(() => {
  if (frame) cancelAnimationFrame(frame)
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
    class="relative isolate h-full min-h-80 w-full overflow-hidden rounded-control border border-line bg-surface-muted"
    @keydown.esc="onEscape"
  >
    <div
      ref="canvas"
      class="absolute inset-0"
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
        :aria-selected="item.id !== undefined && item.id === selected"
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

    <div
      v-if="showList || $slots.toolbar"
      class="absolute left-3 top-3 z-10 flex flex-wrap items-center gap-2"
    >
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
      :empty="query.trim() ? text.noMatches : text.noneInView"
      :selected="selected"
      @choose="chooseRow($event as Row)"
    />

    <div
      v-if="($slots.legend || legendKinds.length) && !(compact && panelMode)"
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
      tabindex="-1"
      :aria-label="panelLabel"
      :class="[
        'absolute z-20 overflow-auto border border-line bg-surface p-4 outline-none',
        compact
          ? 'inset-x-0 bottom-0 max-h-[70%] rounded-t-control border-x-0 border-b-0'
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
      <template v-if="panelMode === 'detail' && selectedFeature">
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
            :close="close"
          />
        </div>
      </template>
      <template v-else-if="cluster">
        <h3 class="mb-3 pr-8 text-ui font-bold">
          {{ panelLabel }}
        </h3>
        <MapClusterList
          :members="cluster.members"
          :zoom-label="text.zoomIn"
          :more-label="text.showMore"
          :partial="partial"
          :more="cluster.more"
          :loading="cluster.loading"
          :selected="selected"
          @choose="chooseMember"
          @zoom="zoomIntoCluster"
          @more="loadMore"
        />
      </template>
    </aside>
  </div>
</template>

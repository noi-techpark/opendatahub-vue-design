<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { X } from '@lucide/vue'
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, useId, watch } from 'vue'
import type { GeoJSONSource, Map as MapLibreMap, Marker } from 'maplibre-gl'
import { focusRing } from '../../../utils/classes'
import { useMediaQuery } from '../../../utils/useMediaQuery'
import { defaultMapStyle, useElementWidth, useMapInstance } from '../../../utils/maps/useMapInstance'
import type { Bbox, Position } from '../../../utils/maps/types'
import { kindColor } from '../../../utils/maps/pin'
import Button from '../../actions/Button/Button.vue'
import MapPin from './MapPin.vue'

export interface MapPoint {
  /** Stable identifier; it is the value of `selected` and what the list and the markers share. */
  id: string
  /** Longitude in degrees (WGS 84). */
  lng: number
  /** Latitude in degrees (WGS 84). */
  lat: number
  /** Name of the place: the marker's accessible name, its list entry and the chip shown beside the selected marker. */
  label: string
  /** One or two characters in the pin's disc that name the kind of place ("P" for parking); the disc stays empty without it. */
  initial?: string
  /** Kind of place, such as a dataset id. It sets the disc colour, the same way for the same kind on every map; places without one share the neutral `map-pin` token. While a place is selected, pins of other kinds turn grey. */
  kind?: string
  /** Greys the pin out regardless of the selection, for places that are present but out of focus. */
  dimmed?: boolean
}

export interface MapViewLabels {
  /** Accessible name of the map region. */
  map: string
  /** Text of the button that opens the list of places, which is the keyboard and screen-reader alternative to the markers. */
  list: string
  /** Name of a cluster marker; `{count}` is replaced by the number of places it holds. */
  cluster: string
  /** Name of the button that closes the detail panel. */
  close: string
  /** Shown while the map loads. */
  loading: string
  /** Shown when the map cannot start (no WebGL, style unreachable); the list of places keeps working. */
  loadError: string
  /** Read once when a marker takes focus, to explain the arrow keys. */
  keyboard: string
}

const props = withDefaults(
  defineProps<{
    /** Places to show, one marker each. Replace the array to change them; the map refits when the set of ids changes. */
    points?: MapPoint[]
    /** URL of a MapLibre style JSON; the default is a quiet greyscale vector style that needs no key. Changing it restyles the map in place. */
    styleUrl?: string
    /** Longitude and latitude the map starts at, used until `fitToData` moves it; defaults to South Tyrol. */
    center?: Position
    /** Zoom the map starts at, used until `fitToData` moves it. */
    zoom?: number
    /** Moves the view to show every point when the map loads and whenever the set of point ids changes. */
    fitToData?: boolean
    /** Groups nearby points into numbered clusters once there are more points than this; `0` always clusters, `Infinity` never. */
    clusterAbove?: number
    /** Distance in pixels within which points merge into one cluster. */
    clusterRadius?: number
    /** Pans to a point when it is selected, and zooms in far enough to leave its cluster when the selection comes from outside the markers. */
    centerOnSelect?: boolean
    /** Lets markers be focused and chosen; turn it off when the points are only context, as under a drawing tool. */
    selectable?: boolean
    /** Shows the button that opens the list of places. Keep it on unless the page next to the map lists them already and says so. */
    showList?: boolean
    /** Strings of the component; any key left out keeps its English default. Pass translations. */
    labels?: Partial<MapViewLabels>
    /** Strings of MapLibre's own zoom and attribution controls, keyed like MapLibre's `locale` option (`NavigationControl.ZoomIn`). */
    controlLabels?: Record<string, string>
  }>(),
  {
    points: () => [],
    styleUrl: defaultMapStyle,
    center: () => [11.35, 46.5],
    zoom: 8,
    fitToData: true,
    clusterAbove: 20,
    clusterRadius: 50,
    centerOnSelect: true,
    selectable: true,
    showList: true,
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

/** `id` of the selected point, or undefined. Choosing a marker or a list entry sets it; choosing the same one again, Escape and the close button clear it. */
const selected = defineModel<string | undefined>('selected')

defineSlots<{
  /** Detail of the selected place, with the point and a function that closes the panel. A card over the map's bottom left, a bottom sheet when the map is narrow; nothing is drawn without this slot. */
  detail?: (props: { point: MapPoint; close: () => void }) => unknown
  /** Key to the markers, drawn at the map's bottom right above the attribution; mark decorative parts `aria-hidden`. */
  legend?: () => unknown
  /** Extra controls in the top-left row beside the list button, such as drawing tools. */
  toolbar?: () => unknown
}>()

interface Entry {
  key: string
  kind: 'point' | 'cluster'
  element: HTMLElement
  marker: Marker
  lng: number
  lat: number
  count: number
  clusterId?: number
  point?: MapPoint
}

const SOURCE = 'points'
const LAYER = 'points-hit'
const CLUSTER_MAX_ZOOM = 14

const text = computed<MapViewLabels>(() => ({
  map: 'Map',
  list: 'Places',
  cluster: '{count} places, zoom in',
  close: 'Close details',
  loading: 'Loading map',
  loadError: 'The map could not be loaded.',
  keyboard: 'Places on the map. Use the arrow keys to move between them, Enter to choose, Escape to clear.',
  ...props.labels,
}))

const root = ref<HTMLElement>()
const canvas = ref<HTMLElement>()
const panel = ref<HTMLElement>()
const listToggle = ref<HTMLElement>()
const listId = useId()
const hintId = useId()
const width = useElementWidth(root)
const compact = computed(() => width.value > 0 && width.value < 560)
const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
const duration = (ms: number) => (reducedMotion.value ? 0 : ms)

const { map, maplibre, status, onStyleLoad, setStyle } = useMapInstance(canvas, () => ({
  style: props.styleUrl,
  center: props.center,
  zoom: props.zoom,
  locale: props.controlLabels,
}))
defineExpose({ map })

const byId = computed(() => new Map(props.points.map((point) => [point.id, point])))
const selectedPoint = computed(() => (selected.value === undefined ? undefined : byId.value.get(selected.value)))
const clustering = computed(() => props.points.length > props.clusterAbove)
const collection = computed(() => ({
  type: 'FeatureCollection' as const,
  features: props.points.map((point) => ({
    type: 'Feature' as const,
    geometry: { type: 'Point' as const, coordinates: [point.lng, point.lat] },
    properties: { id: point.id },
  })),
}))

const entries = new Map<string, Entry>()
const visible = shallowRef<Entry[]>([])
const buttons = new Map<string, HTMLElement>()
const rovingKey = ref<string>()
const listOpen = ref(false)
let pendingFocus: Position | undefined
let installedClustering: boolean | undefined
let fitted = ''
let frame = 0
const listenersFor = new WeakSet<object>()

// West to east, then north to south: the order the arrow keys walk.
const ordered = computed(() => [...visible.value].sort((a, b) => a.lng - b.lng || b.lat - a.lat))
const selectedKey = computed(() => (selected.value === undefined ? undefined : `p:${selected.value}`))
const tabbableKey = computed(() => {
  const keys = ordered.value.map((entry) => entry.key)
  return [rovingKey.value, selectedKey.value].find((key) => key !== undefined && keys.includes(key)) ?? keys[0]
})

function install() {
  const instance = map.value
  if (!instance) return
  if (instance.getLayer(LAYER)) instance.removeLayer(LAYER)
  if (instance.getSource(SOURCE)) instance.removeSource(SOURCE)
  installedClustering = clustering.value
  instance.addSource(SOURCE, {
    type: 'geojson',
    data: collection.value,
    cluster: clustering.value,
    clusterRadius: props.clusterRadius,
    clusterMaxZoom: CLUSTER_MAX_ZOOM,
  })
  // Markers are HTML so that they are real buttons; this invisible layer only tells which points and clusters are in view.
  instance.addLayer({ id: LAYER, type: 'circle', source: SOURCE, paint: { 'circle-radius': 12, 'circle-opacity': 0 } })
}

function refresh() {
  const instance = map.value
  const module = maplibre.value
  if (!instance || !module || !instance.getLayer(LAYER)) return
  const next = new Map<string, Entry>()
  for (const feature of instance.queryRenderedFeatures({ layers: [LAYER] })) {
    const properties = (feature.properties ?? {}) as Record<string, unknown>
    const [lng, lat] = (feature.geometry as unknown as { coordinates: Position }).coordinates
    const isCluster = properties.cluster === true
    const point = isCluster ? undefined : byId.value.get(String(properties.id))
    if (!isCluster && !point) continue
    const key = isCluster ? `c:${properties.cluster_id}` : `p:${point!.id}`
    if (next.has(key)) continue
    let entry = entries.get(key)
    if (!entry) {
      const element = document.createElement('div')
      const marker = new module.Marker({ element, anchor: 'center', offset: [0, -30] }).setLngLat([lng, lat]).addTo(instance)
      entry = { key, kind: isCluster ? 'cluster' : 'point', element, marker, lng, lat, count: 1 }
    }
    Object.assign(entry, { lng, lat, point, count: isCluster ? Number(properties.point_count) : 1, clusterId: isCluster ? Number(properties.cluster_id) : undefined })
    next.set(key, entry)
  }
  for (const [key, entry] of entries) if (!next.has(key)) entry.marker.remove()
  entries.clear()
  for (const [key, entry] of next) entries.set(key, entry)
  visible.value = [...next.values()]
  styleElements()
  if (pendingFocus) {
    const [lng, lat] = pendingFocus
    pendingFocus = undefined
    const nearest = [...next.values()].sort((a, b) => (a.lng - lng) ** 2 + (a.lat - lat) ** 2 - ((b.lng - lng) ** 2 + (b.lat - lat) ** 2))[0]
    if (nearest) nextTick(() => buttons.get(nearest.key)?.focus())
  }
}

function schedule() {
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    refresh()
  })
}

function styleElements() {
  for (const entry of entries.values()) {
    entry.element.style.zIndex = entry.key === selectedKey.value ? '2' : ''
    // Display-only markers must not swallow the clicks of a drawing tool underneath.
    entry.element.style.pointerEvents = props.selectable ? '' : 'none'
  }
}

function fit(animate: boolean) {
  const instance = map.value
  const module = maplibre.value
  const signature = props.points.map((point) => point.id).join('|')
  if (!props.fitToData || !instance || !module || !props.points.length || signature === fitted) return
  fitted = signature
  const bounds = new module.LngLatBounds()
  for (const point of props.points) bounds.extend([point.lng, point.lat])
  instance.fitBounds(bounds, { padding: { top: 90, right: 50, bottom: 30, left: 50 }, maxZoom: 14, duration: animate ? duration(400) : 0 })
}

onStyleLoad((instance) => {
  install()
  fit(false)
  schedule()
  if (!listenersFor.has(instance)) {
    listenersFor.add(instance)
    instance.on('idle', schedule)
    instance.on('moveend', () => {
      schedule()
      const bounds = instance.getBounds()
      emit('boundschange', [bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth()])
    })
    emit('ready', instance)
  }
})

watch(
  () => props.points,
  () => {
    const instance = map.value
    if (!instance?.getSource(SOURCE)) return
    if (installedClustering !== clustering.value) install()
    else (instance.getSource(SOURCE) as GeoJSONSource).setData(collection.value)
    fit(true)
    schedule()
  },
)
watch(() => props.styleUrl, (url) => setStyle(url))
watch(() => props.selectable, styleElements)
watch(selected, (id, previous) => {
  styleElements()
  if (id === undefined || id === previous) return
  const point = byId.value.get(id)
  const instance = map.value
  if (!point || !instance || !props.centerOnSelect) return
  const outside = !entries.has(`p:${id}`)
  instance.easeTo({
    center: [point.lng, point.lat],
    zoom: outside && clustering.value ? Math.max(instance.getZoom(), CLUSTER_MAX_ZOOM + 1) : instance.getZoom(),
    duration: duration(500),
  })
})

function choose(id: string) {
  selected.value = selected.value === id ? undefined : id
}

async function expand(entry: Entry) {
  const instance = map.value
  const source = instance?.getSource(SOURCE) as GeoJSONSource | undefined
  if (!instance || !source || entry.clusterId === undefined) return
  pendingFocus = [entry.lng, entry.lat]
  const zoom = await source.getClusterExpansionZoom(entry.clusterId)
  instance.easeTo({ center: [entry.lng, entry.lat], zoom: Math.min(zoom, CLUSTER_MAX_ZOOM + 1), duration: duration(500) })
}

function onActivate(entry: Entry) {
  rovingKey.value = entry.key
  if (entry.kind === 'cluster') void expand(entry)
  else if (entry.point) choose(entry.point.id)
}

function onMarkerKey(event: KeyboardEvent, entry: Entry) {
  const list = ordered.value
  const index = list.findIndex((item) => item.key === entry.key)
  const targets: Record<string, Entry | undefined> = {
    ArrowRight: list[index + 1],
    ArrowDown: list[index + 1],
    ArrowLeft: list[index - 1],
    ArrowUp: list[index - 1],
    Home: list[0],
    End: list[list.length - 1],
  }
  if (!(event.key in targets)) return
  event.preventDefault()
  const target = targets[event.key]
  if (!target) return
  rovingKey.value = target.key
  buttons.get(target.key)?.focus()
}

function bindButton(key: string, element: unknown) {
  if (element instanceof HTMLElement) buttons.set(key, element)
  else buttons.delete(key)
}

function chooseFromList(id: string) {
  selected.value = id
  listOpen.value = false
  nextTick(() => (panel.value ?? listToggle.value?.querySelector('button'))?.focus())
}

function close() {
  selected.value = undefined
}

function onEscape() {
  if (listOpen.value) {
    listOpen.value = false
    listToggle.value?.querySelector('button')?.focus()
  } else if (selected.value !== undefined) close()
}

const activeKind = computed(() => selectedPoint.value?.kind)
const isDimmed = (point: MapPoint) => !!point.dimmed || (activeKind.value !== undefined && point.kind !== activeKind.value)
const colorOf = (point?: MapPoint) => (point?.kind ? kindColor(point.kind) : undefined)

onBeforeUnmount(() => {
  if (frame) cancelAnimationFrame(frame)
  for (const entry of entries.values()) entry.marker.remove()
  entries.clear()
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

    <Teleport
      v-for="entry in visible"
      :key="entry.key"
      :to="entry.element"
    >
      <button
        v-if="selectable"
        :ref="(el) => bindButton(entry.key, el)"
        type="button"
        :aria-label="entry.kind === 'cluster' ? text.cluster.replace('{count}', String(entry.count)) : entry.point?.label"
        :aria-pressed="entry.point ? selected === entry.point.id : undefined"
        :aria-describedby="entry.key === tabbableKey ? hintId : undefined"
        :tabindex="entry.key === tabbableKey ? 0 : -1"
        class="group pointer-events-none relative block outline-none"
        @click="onActivate(entry)"
        @keydown="onMarkerKey($event, entry)"
        @focus="rovingKey = entry.key"
      >
        <MapPin
          :count="entry.count"
          :initial="entry.point?.initial"
          :color="colorOf(entry.point)"
          :dimmed="!!entry.point && isDimmed(entry.point)"
          :active="!!entry.point && selected === entry.point.id"
        />
        <span
          v-if="entry.point"
          aria-hidden="true"
          :class="[
            'pointer-events-none absolute left-full top-6 z-10 ml-0.5 whitespace-nowrap rounded-inner border border-line bg-surface px-1.5 text-caption text-ink',
            selected === entry.point.id ? '' : 'invisible group-hover:visible group-focus-visible:visible',
          ]"
        >{{ entry.point.label }}</span>
      </button>
      <span
        v-else
        class="block"
      >
        <MapPin
          :count="entry.count"
          :initial="entry.point?.initial"
          :color="colorOf(entry.point)"
          :dimmed="!!entry.point && isDimmed(entry.point)"
        />
      </span>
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
          {{ text.list }} ({{ points.length }})
        </Button>
      </span>
      <slot name="toolbar" />
    </div>

    <div
      v-if="listOpen"
      :id="listId"
      class="absolute left-3 top-14 z-20 max-h-[60%] w-72 max-w-[calc(100%-1.5rem)] overflow-auto rounded-control border border-line bg-surface"
    >
      <ul class="divide-y divide-line">
        <li
          v-for="point in points"
          :key="point.id"
        >
          <button
            type="button"
            :aria-pressed="selected === point.id"
            :class="[
              'block w-full px-3 py-2 text-left text-body hover:bg-surface-muted pointer-coarse:min-h-touch',
              selected === point.id ? 'bg-ink text-primary-on hover:bg-ink' : 'text-ink',
              focusRing,
            ]"
            @click="chooseFromList(point.id)"
          >
            {{ point.label }}
          </button>
        </li>
      </ul>
    </div>

    <div
      v-if="$slots.legend && !(compact && selectedPoint && $slots.detail)"
      class="absolute bottom-8 right-3 z-10 max-w-[calc(100%-1.5rem)] rounded-control border border-line bg-surface px-2.5 py-1.5 text-body-sm text-ink"
    >
      <slot name="legend" />
    </div>

    <aside
      v-if="selectedPoint && $slots.detail"
      ref="panel"
      tabindex="-1"
      :aria-label="selectedPoint.label"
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
      <div class="pr-8">
        <slot
          name="detail"
          :point="selectedPoint"
          :close="close"
        />
      </div>
    </aside>
  </div>
</template>

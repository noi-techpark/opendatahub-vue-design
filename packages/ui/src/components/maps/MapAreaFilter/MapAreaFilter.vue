<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef, useId, watch } from 'vue'
import type { Map as MapLibreMap } from 'maplibre-gl'
import { useMediaQuery } from '../../../utils/useMediaQuery'
import { round } from '../../../utils/maps/geo'
import { createDrawing } from '../../../utils/maps/drawing'
import type { Drawing, DrawTool } from '../../../utils/maps/drawing'
import { bboxOf, distinctVertices, parseShape, rectangle, simplifyShape } from '../../../utils/maps/shape'
import type { Shape, ShapeErrorCode } from '../../../utils/maps/shape'
import type { Bbox, MapGeometry, MultiPolygonGeometry, PolygonGeometry, Position } from '../../../utils/maps/types'
import { toWkt } from '../../../utils/maps/wkt'
import Button from '../../actions/Button/Button.vue'
import Textarea from '../../forms/Textarea/Textarea.vue'
import TextInput from '../../forms/TextInput/TextInput.vue'
import MapView from '../MapView/MapView.vue'
import type { MapPoint } from '../MapView/MapView.vue'

export interface AreaFilterValue {
  /** The area as a GeoJSON geometry in WGS 84, rings closed, simplified to the limits of an Open Data Hub search (5 decimals, at most 250 vertices, 10 polygons); a rectangle has five positions. A MultiPolygon comes only from the WKT field. */
  geometry: PolygonGeometry | MultiPolygonGeometry
  /** West, south, east and north edges of the area, for APIs that filter by bounding box. */
  bbox: Bbox
  /** The area as WKT, POLYGON or MULTIPOLYGON, longitude then latitude, within the API's 5,000 characters: what `GET /v1/datasets?shape=` takes. Absent on a value built by hand; set it with `simplifyShape`. */
  wkt?: string
  /** Set when drawing or typing gave more vertices than the API takes and the area was simplified: the counts before and after. */
  simplified?: { from: number; to: number }
}

export interface MapAreaFilterLabels {
  /** Accessible name of the map. */
  map: string
  /** Button that starts drawing a rectangle. */
  drawRectangle: string
  /** Button that starts drawing a polygon. */
  drawPolygon: string
  /** Button that stops drawing without keeping an unfinished shape. */
  cancel: string
  /** Button that removes the area. */
  clear: string
  /** Legend of the group of fields that set an area without a pointer. */
  coordinates: string
  /** Label of the west edge field. */
  west: string
  /** Label of the south edge field. */
  south: string
  /** Label of the east edge field. */
  east: string
  /** Label of the north edge field. */
  north: string
  /** Button that applies the coordinate fields as a rectangle. */
  apply: string
  /** Error when west is not left of east or south not below north. */
  invalidBounds: string
  /** Error under a coordinate field that is empty or not a number. */
  invalidNumber: string
  /** Error under a coordinate field outside longitudes -180 to 180 or latitudes -90 to 90. */
  outOfRange: string
  /** Instruction while a rectangle is being drawn. */
  hintRectangle: string
  /** Instruction while a polygon is being drawn. */
  hintPolygon: string
  /** What the fields below do and that they reach every result the drawing tools do. */
  hintManual: string
  /** Label of the field that takes a polygon as WKT. */
  wkt: string
  /** Example and format shown with the WKT field. */
  wktHint: string
  /** Button that applies the WKT field. */
  applyWkt: string
  /** Button that fills the fields with the area the map shows. */
  currentView: string
  /** Error: the WKT field is empty. */
  errorEmpty: string
  /** Error: the WKT text is not well formed. */
  errorSyntax: string
  /** Error: the WKT is a geometry other than POLYGON or MULTIPOLYGON. */
  errorUnsupported: string
  /** Error: a longitude or latitude is out of range. */
  errorRange: string
  /** Error: a ring has fewer than four positions. */
  errorTooFewPositions: string
  /** Error: a ring does not end where it starts. */
  errorOpenRing: string
  /** Error: the text starts with `SRID=`, which the API does not take. */
  errorSrid: string
  /** Error: more than 10 polygons. */
  errorTooManyPolygons: string
  /** Error: the area cannot be simplified to 250 vertices. */
  errorTooManyVertices: string
  /** Error: the area cannot be written in 5,000 characters. */
  errorTooLong: string
  /** Error: simplifying left nothing of the area. */
  errorCollapsed: string
  /** Announced when a rectangle is set. */
  announceRectangle: string
  /** Announced when a polygon is set; `{count}` is the number of vertices. */
  announcePolygon: string
  /** Announced when a polygon was simplified; `{count}` is the vertices now, `{from}` before. */
  announceSimplified: string
  /** Announced when the area is removed. */
  announceCleared: string
  /** Announced when an area is refused; `{reason}` is the error text. */
  announceInvalid: string
}

const props = withDefaults(
  defineProps<{
    /** Places to show as context, display-only. The filter itself is the area; apply it to your own data, for example with `withinArea`. */
    points?: MapPoint[]
    /** Shapes offered in the toolbar. */
    tools?: Array<'rectangle' | 'polygon'>
    /** Buttons that fill the fields with an area, such as "South Tyrol"; the current view is always offered. */
    presets?: Array<{ label: string; bbox: Bbox }>
    /** Style of the base map; see `MapView`. */
    styleUrl?: string
    /** Longitude and latitude the map starts at. */
    center?: Position
    /** Zoom the map starts at. */
    zoom?: number
    /** Strings of the component; any key left out keeps its English default. Pass translations. */
    labels?: Partial<MapAreaFilterLabels>
    /** Strings of MapLibre's own controls; see `MapView`. */
    controlLabels?: Record<string, string>
  }>(),
  { points: () => [], tools: () => ['rectangle', 'polygon'], presets: () => [], styleUrl: undefined, center: undefined, zoom: undefined, labels: () => ({}), controlLabels: undefined },
)

/** The area to filter by, or undefined for no area. Drawing, editing, clearing, the coordinate fields and the WKT field write it; setting it from outside redraws the shape. */
const model = defineModel<AreaFilterValue | undefined>()

const text = computed<MapAreaFilterLabels>(() => ({
  map: 'Map',
  drawRectangle: 'Draw rectangle',
  drawPolygon: 'Draw polygon',
  cancel: 'Cancel drawing',
  clear: 'Clear area',
  coordinates: 'Set the area without drawing',
  west: 'West',
  south: 'South',
  east: 'East',
  north: 'North',
  apply: 'Set area',
  invalidBounds: 'West must be left of east and south below north.',
  invalidNumber: 'Enter a number.',
  outOfRange: 'Longitudes run from -180 to 180, latitudes from -90 to 90.',
  hintRectangle: 'Click one corner, then the opposite corner, or press and drag. Escape cancels.',
  hintPolygon: 'Click to add corners, click the first corner or press Enter to close the shape, Escape to cancel.',
  hintManual: 'Type the edges of a rectangle in decimal degrees, or a polygon as WKT. Both do what the drawing tools do, and drawing fills them in.',
  wkt: 'Polygon as WKT',
  wktHint: 'POLYGON ((11.3 46.4, 11.5 46.4, 11.5 46.6, 11.3 46.4)): longitude, then latitude. MULTIPOLYGON is accepted.',
  applyWkt: 'Set area from WKT',
  currentView: 'Use the current view',
  errorEmpty: 'Enter a polygon.',
  errorSyntax: 'The text is not valid WKT.',
  errorUnsupported: 'Only POLYGON and MULTIPOLYGON are accepted.',
  errorRange: 'A longitude or latitude is out of range.',
  errorTooFewPositions: 'A ring needs at least four positions.',
  errorOpenRing: 'A ring must end where it starts.',
  errorSrid: 'Leave out the SRID= prefix.',
  errorTooManyPolygons: 'At most 10 polygons are accepted.',
  errorTooManyVertices: 'The area is too complex to simplify to 250 vertices.',
  errorTooLong: 'The area cannot be written in 5,000 characters.',
  errorCollapsed: 'The area is too small to keep.',
  announceRectangle: 'Rectangle set, 4 edges',
  announcePolygon: 'Polygon set, {count} vertices',
  announceSimplified: 'Polygon set, {count} vertices, simplified from {from}',
  announceCleared: 'Area cleared',
  announceInvalid: 'Area is invalid: {reason}',
  ...props.labels,
}))

const errorText = (code: ShapeErrorCode): string =>
  ({
    empty: text.value.errorEmpty,
    syntax: text.value.errorSyntax,
    unsupported: text.value.errorUnsupported,
    range: text.value.errorRange,
    tooFewPositions: text.value.errorTooFewPositions,
    openRing: text.value.errorOpenRing,
    srid: text.value.errorSrid,
    tooManyPolygons: text.value.errorTooManyPolygons,
    tooManyVertices: text.value.errorTooManyVertices,
    tooLong: text.value.errorTooLong,
    collapsed: text.value.errorCollapsed,
  })[code]

const fill = (template: string, values: Record<string, string | number>) => template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match))

const root = ref<HTMLElement>()
const map = shallowRef<MapLibreMap>()
let drawing: Drawing | undefined
let emitted: AreaFilterValue | undefined
let disposed = false
const activeTool = ref<DrawTool>()
const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
const announcement = ref('')
const manualId = useId()

const fields = ref({ west: '', south: '', east: '', north: '' })
const wktText = ref('')
const edges = ['west', 'south', 'east', 'north'] as const
type Edge = (typeof edges)[number]
const fieldErrors = ref<Partial<Record<Edge, string>>>({})
const wktError = ref<string>()
/** An error of an area that came from the tools or the edge fields, shown with the others. */
const commitError = ref<string>()
const errorMessages = computed(() => [...edges.flatMap((edge) => (fieldErrors.value[edge] ? [{ id: `${manualId}-${edge}`, text: `${text.value[edge]}: ${fieldErrors.value[edge]}` }] : [])), ...(wktError.value ? [{ id: `${manualId}-wkt`, text: wktError.value }] : []), ...(commitError.value ? [{ id: `${manualId}-commit`, text: commitError.value }] : [])])

function announce(message: string) {
  announcement.value = ''
  setTimeout(() => (announcement.value = message), 0)
}

function fillFields(value: AreaFilterValue | undefined) {
  fields.value = Object.fromEntries(edges.map((edge, i) => [edge, value ? String(round(value.bbox[i]!, 5)) : ''])) as typeof fields.value
  wktText.value = value ? (value.wkt ?? toWkt(value.geometry, 5)) : ''
  fieldErrors.value = {}
  wktError.value = undefined
  commitError.value = undefined
}

function valueOf(shape: Shape, wkt: string, simplified: { from: number; to: number } | undefined): AreaFilterValue {
  return { geometry: shape, bbox: bboxOf(shape).map((n) => round(n)) as Bbox, wkt, ...(simplified ? { simplified } : {}) }
}

function isRectangle({ geometry, bbox }: AreaFilterValue) {
  if (geometry.type !== 'Polygon') return false
  const ring = geometry.coordinates[0]
  return geometry.coordinates.length === 1 && ring?.length === 5 && ring.every(([lng, lat]) => (lng === bbox[0] || lng === bbox[2]) && (lat === bbox[1] || lat === bbox[3]))
}

// `keepFields` leaves coordinates a person is typing alone when there is no area to replace them
// with: the drawing attaches when the map has loaded, which can be in the middle of typing.
function sync(fit: boolean, keepFields = false) {
  const value = model.value
  if (value || !keepFields) fillFields(value)
  if (!drawing) return
  // A MultiPolygon is shown by the map's area layer; the drawing tools edit one polygon.
  drawing.show(value && value.geometry.type === 'Polygon' ? value.geometry : undefined, value && isRectangle(value) ? 'rectangle' : 'polygon')
  if (!value || !fit || !map.value) return
  const [west, south, east, north] = value.bbox
  map.value.fitBounds([[west, south], [east, north]], { padding: 48, maxZoom: 15, duration: reducedMotion.value ? 0 : 400 })
}

/** Brings a shape to the API's limits, sets it as the area and says what happened; false when it cannot be made to fit. */
function commit(shape: Shape, origin: 'draw' | 'fields' | 'wkt'): boolean {
  const result = simplifyShape(shape)
  if (result.error || !result.shape || !result.wkt) {
    const reason = errorText(result.error ?? 'collapsed')
    if (origin === 'wkt') wktError.value = reason
    else commitError.value = reason
    announce(fill(text.value.announceInvalid, { reason }))
    return false
  }
  const value = valueOf(result.shape, result.wkt, result.simplified ? { from: result.from, to: result.to } : undefined)
  if (origin === 'draw') {
    emitted = value
    fillFields(value)
    // The outline the API will get is the outline shown.
    if (result.simplified && value.geometry.type === 'Polygon') drawing?.show(value.geometry, 'polygon')
  }
  model.value = value
  const rect = isRectangle(value)
  announce(
    rect
      ? text.value.announceRectangle
      : fill(value.simplified ? text.value.announceSimplified : text.value.announcePolygon, { count: distinctVertices(result.shape), from: distinctVertices(shape) }),
  )
  return true
}

async function attach(instance: MapLibreMap) {
  map.value = instance
  const created = await createDrawing(instance, root.value!, {
    editable: true,
    onChange(geometry: MapGeometry | undefined) {
      if (!geometry) {
        emitted = undefined
        model.value = undefined
        fillFields(undefined)
        announce(text.value.announceCleared)
        return
      }
      if (geometry.type === 'Polygon') commit(geometry, 'draw')
    },
    onIdle() {
      activeTool.value = undefined
    },
  })
  if (disposed) return created.destroy()
  drawing = created
  sync(true, true)
}

watch(model, (value) => {
  if (value === emitted) return
  emitted = undefined
  sync(true)
})

function toggle(tool: DrawTool) {
  // `cancel` goes idle, which clears `activeTool`; the tool that was active is read first.
  const active = activeTool.value
  if (active) drawing?.cancel()
  if (active === tool) {
    activeTool.value = undefined
    return
  }
  activeTool.value = tool
  drawing?.start(tool)
}

function applyFields() {
  const errors: Partial<Record<Edge, string>> = {}
  const numbers = {} as Record<Edge, number>
  for (const edge of edges) {
    const raw = fields.value[edge].trim().replace(',', '.')
    const value = raw === '' ? Number.NaN : Number(raw)
    numbers[edge] = value
    if (!Number.isFinite(value)) errors[edge] = text.value.invalidNumber
    else if (Math.abs(value) > (edge === 'west' || edge === 'east' ? 180 : 90)) errors[edge] = text.value.outOfRange
  }
  if (!errors.west && !errors.east && numbers.west >= numbers.east) errors.west = errors.east = text.value.invalidBounds
  if (!errors.south && !errors.north && numbers.south >= numbers.north) errors.south = errors.north = text.value.invalidBounds
  fieldErrors.value = errors
  wktError.value = undefined
  commitError.value = undefined
  const first = edges.find((edge) => errors[edge])
  if (first) {
    announce(fill(text.value.announceInvalid, { reason: errors[first]! }))
    return
  }
  commit(rectangle([numbers.west, numbers.south, numbers.east, numbers.north]), 'fields')
}

function applyWkt() {
  fieldErrors.value = {}
  wktError.value = undefined
  const result = parseShape(wktText.value)
  if (result.error) {
    wktError.value = errorText(result.error)
    announce(fill(text.value.announceInvalid, { reason: wktError.value }))
    return
  }
  commit(result.shape!, 'wkt')
}

function clear() {
  if (drawing) drawing.clear()
  else {
    model.value = undefined
    fillFields(undefined)
    announce(text.value.announceCleared)
  }
}

function useBbox(bbox: Bbox) {
  fields.value = Object.fromEntries(edges.map((edge, i) => [edge, String(round(bbox[i]!, 5))])) as typeof fields.value
  fieldErrors.value = {}
}

function useCurrentView() {
  const bounds = map.value?.getBounds()
  if (bounds) useBbox([bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth()])
}

const hint = computed(() => (activeTool.value === 'rectangle' ? text.value.hintRectangle : text.value.hintPolygon))
const shown = computed(() => (model.value?.geometry.type === 'MultiPolygon' ? (model.value.wkt ?? toWkt(model.value.geometry, 5)) : undefined))
const describedBy = (edge: Edge) => (fieldErrors.value[edge] ? `${manualId}-${edge}` : `${manualId}-hint`)

onBeforeUnmount(() => {
  disposed = true
  drawing?.destroy()
})
</script>

<template>
  <div
    ref="root"
    class="flex flex-col gap-3"
  >
    <div class="h-96">
      <MapView
        :points="points"
        :selectable="false"
        :show-list="false"
        :fit-to-data="!model && points.length > 0"
        :style-url="styleUrl"
        :center="center"
        :zoom="zoom"
        :shape="shown"
        :labels="{ map: text.map }"
        :control-labels="controlLabels"
        @ready="attach"
      >
        <template #toolbar>
          <Button
            v-for="tool in tools"
            :key="tool"
            size="sm"
            :variant="activeTool === tool ? 'primary' : 'secondary'"
            :aria-pressed="activeTool === tool"
            @click="toggle(tool)"
          >
            {{ activeTool === tool ? text.cancel : tool === 'rectangle' ? text.drawRectangle : text.drawPolygon }}
          </Button>
          <Button
            size="sm"
            :disabled="!model"
            @click="clear"
          >
            {{ text.clear }}
          </Button>
        </template>
      </MapView>
    </div>
    <p
      v-if="activeTool"
      role="status"
      class="text-body-sm text-ink-muted"
    >
      {{ hint }}
    </p>
    <p
      role="status"
      class="sr-only"
    >
      {{ announcement }}
    </p>
    <fieldset class="rounded-control border border-line bg-surface p-3">
      <legend class="px-1 text-body font-bold">
        {{ text.coordinates }}
      </legend>
      <p
        :id="`${manualId}-hint`"
        class="mb-3 text-body-sm text-ink-muted"
      >
        {{ text.hintManual }}
      </p>
      <form
        novalidate
        @submit.prevent="applyFields"
      >
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <TextInput
            v-for="edge in edges"
            :key="edge"
            v-model="fields[edge]"
            :label="text[edge]"
            inputmode="decimal"
            :invalid="!!fieldErrors[edge]"
            :aria-describedby="describedBy(edge)"
          />
        </div>
        <div class="mt-3 flex flex-wrap gap-2">
          <Button
            size="sm"
            type="submit"
          >
            {{ text.apply }}
          </Button>
          <Button
            size="sm"
            type="button"
            @click="useCurrentView"
          >
            {{ text.currentView }}
          </Button>
          <Button
            v-for="preset in presets"
            :key="preset.label"
            size="sm"
            type="button"
            @click="useBbox(preset.bbox)"
          >
            {{ preset.label }}
          </Button>
        </div>
      </form>
      <form
        class="mt-4 border-t border-line pt-3"
        novalidate
        @submit.prevent="applyWkt"
      >
        <Textarea
          v-model="wktText"
          :label="text.wkt"
          :rows="3"
          mono
          spellcheck="false"
          :invalid="!!wktError"
          :aria-describedby="wktError ? `${manualId}-wkt` : `${manualId}-wkt-hint`"
        />
        <p
          :id="`${manualId}-wkt-hint`"
          class="mt-1 text-caption text-ink-muted"
        >
          {{ text.wktHint }}
        </p>
        <div class="mt-3 flex flex-wrap gap-2">
          <Button
            size="sm"
            type="submit"
          >
            {{ text.applyWkt }}
          </Button>
          <Button
            size="sm"
            type="button"
            :disabled="!model"
            @click="clear"
          >
            {{ text.clear }}
          </Button>
        </div>
      </form>
      <div
        v-if="errorMessages.length"
        role="alert"
        class="mt-3"
      >
        <ul class="flex flex-col gap-1 text-body-sm text-danger">
          <li
            v-for="message in errorMessages"
            :id="message.id"
            :key="message.id"
          >
            {{ message.text }}
          </li>
        </ul>
      </div>
    </fieldset>
  </div>
</template>

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import type { Map as MapLibreMap } from 'maplibre-gl'
import { useMediaQuery } from '../../../utils/useMediaQuery'
import { bboxOfGeometry, bboxToPolygon, round } from '../../../utils/maps/geo'
import { createDrawing } from '../../../utils/maps/drawing'
import type { Drawing, DrawTool } from '../../../utils/maps/drawing'
import type { Bbox, MapGeometry, PolygonGeometry, Position } from '../../../utils/maps/types'
import Button from '../../actions/Button/Button.vue'
import TextInput from '../../forms/TextInput/TextInput.vue'
import MapView from '../MapView/MapView.vue'
import type { MapPoint } from '../MapView/MapView.vue'

export interface AreaFilterValue {
  /** The area as a GeoJSON Polygon geometry in WGS 84, ring closed; a rectangle has five positions. */
  geometry: PolygonGeometry
  /** West, south, east and north edges of the area, for APIs that filter by bounding box. */
  bbox: Bbox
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
  /** Summary of the disclosure with the coordinate fields, the way to set an area without a pointer. */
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
  /** Error under the fields when they are not numbers in range or west is not left of east, south below north. */
  invalidBounds: string
  /** Instruction while a rectangle is being drawn. */
  hintRectangle: string
  /** Instruction while a polygon is being drawn. */
  hintPolygon: string
}

const props = withDefaults(
  defineProps<{
    /** Places to show as context, display-only. The filter itself is the area; apply it to your own data, for example with `withinArea`. */
    points?: MapPoint[]
    /** Shapes offered in the toolbar. */
    tools?: Array<'rectangle' | 'polygon'>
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
  { points: () => [], tools: () => ['rectangle', 'polygon'], styleUrl: undefined, center: undefined, zoom: undefined, labels: () => ({}), controlLabels: undefined },
)

/** The area to filter by, or undefined for no area. Drawing, editing, clearing and the coordinate fields write it; setting it from outside redraws the shape. */
const model = defineModel<AreaFilterValue | undefined>()

const text = computed<MapAreaFilterLabels>(() => ({
  map: 'Map',
  drawRectangle: 'Draw rectangle',
  drawPolygon: 'Draw polygon',
  cancel: 'Cancel drawing',
  clear: 'Clear area',
  coordinates: 'Enter coordinates',
  west: 'West',
  south: 'South',
  east: 'East',
  north: 'North',
  apply: 'Set area',
  invalidBounds: 'Enter longitudes between -180 and 180 and latitudes between -90 and 90, with west left of east and south below north.',
  hintRectangle: 'Click one corner, then the opposite corner, or press and drag. Escape cancels.',
  hintPolygon: 'Click to add corners, click the first corner or press Enter to close the shape, Escape to cancel.',
  ...props.labels,
}))

const root = ref<HTMLElement>()
const map = shallowRef<MapLibreMap>()
let drawing: Drawing | undefined
let emitted: AreaFilterValue | undefined
let disposed = false
const activeTool = ref<DrawTool>()
const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

const fields = ref({ west: '', south: '', east: '', north: '' })
const fieldError = ref(false)
const edges = ['west', 'south', 'east', 'north'] as const

function fill(bbox: Bbox | undefined) {
  fields.value = Object.fromEntries(edges.map((edge, i) => [edge, bbox ? String(round(bbox[i]!, 5)) : ''])) as typeof fields.value
  fieldError.value = false
}

function valueOf(geometry: MapGeometry | undefined): AreaFilterValue | undefined {
  if (geometry?.type !== 'Polygon') return undefined
  return { geometry, bbox: bboxOfGeometry(geometry).map((n) => round(n)) as Bbox }
}

function isRectangle({ geometry, bbox }: AreaFilterValue) {
  const ring = geometry.coordinates[0]
  return geometry.coordinates.length === 1 && ring?.length === 5 && ring.every(([lng, lat]) => (lng === bbox[0] || lng === bbox[2]) && (lat === bbox[1] || lat === bbox[3]))
}

// `keepFields` leaves coordinates a person is typing alone when there is no area to replace them
// with: the drawing attaches when the map has loaded, which can be in the middle of typing.
function sync(fit: boolean, keepFields = false) {
  const value = model.value
  if (value || !keepFields) fill(value?.bbox)
  if (!drawing) return
  drawing.show(value?.geometry, value && isRectangle(value) ? 'rectangle' : 'polygon')
  if (!value || !fit || !map.value) return
  const [west, south, east, north] = value.bbox
  map.value.fitBounds([[west, south], [east, north]], { padding: 48, maxZoom: 15, duration: reducedMotion.value ? 0 : 400 })
}

async function attach(instance: MapLibreMap) {
  map.value = instance
  const created = await createDrawing(instance, root.value!, {
    editable: true,
    onChange(geometry) {
      emitted = valueOf(geometry)
      model.value = emitted
      fill(emitted?.bbox)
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
  if (activeTool.value) drawing?.cancel()
  if (activeTool.value === tool) {
    activeTool.value = undefined
    return
  }
  activeTool.value = tool
  drawing?.start(tool)
}

function applyFields() {
  const [west, south, east, north] = edges.map((edge) => Number(fields.value[edge].replace(',', '.')))
  const numbers = [west, south, east, north]
  const valid =
    edges.every((edge) => fields.value[edge].trim() !== '') &&
    numbers.every(Number.isFinite) &&
    Math.abs(west!) <= 180 && Math.abs(east!) <= 180 && Math.abs(south!) <= 90 && Math.abs(north!) <= 90 &&
    west! < east! && south! < north!
  fieldError.value = !valid
  if (!valid) return
  const bbox: Bbox = [west!, south!, east!, north!]
  model.value = { geometry: bboxToPolygon(bbox), bbox }
}

const hint = computed(() => (activeTool.value === 'rectangle' ? text.value.hintRectangle : text.value.hintPolygon))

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
            @click="drawing?.clear()"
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
    <details class="rounded-control border border-line bg-surface">
      <summary class="cursor-pointer px-3 py-2 text-body font-bold marker:text-ink-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus">
        {{ text.coordinates }}
      </summary>
      <form
        class="border-t border-line p-3"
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
            :invalid="fieldError"
          />
        </div>
        <p
          v-if="fieldError"
          role="alert"
          class="mt-2 text-body-sm text-danger"
        >
          {{ text.invalidBounds }}
        </p>
        <Button
          class="mt-3"
          size="sm"
          type="submit"
        >
          {{ text.apply }}
        </Button>
      </form>
    </details>
  </div>
</template>

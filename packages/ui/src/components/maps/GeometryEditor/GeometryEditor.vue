<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import type { Map as MapLibreMap } from 'maplibre-gl'
import { focusRing } from '../../../utils/classes'
import { useMediaQuery } from '../../../utils/useMediaQuery'
import { bboxOfGeometry } from '../../../utils/maps/geo'
import { createDrawing } from '../../../utils/maps/drawing'
import type { Drawing, DrawTool } from '../../../utils/maps/drawing'
import type { GeometryKind, MapGeometry, Position } from '../../../utils/maps/types'
import { parseWkt, toWkt } from '../../../utils/maps/wkt'
import type { WktErrorCode } from '../../../utils/maps/wkt'
import Button from '../../actions/Button/Button.vue'
import FormField from '../../forms/FormField/FormField.vue'
import MapView from '../MapView/MapView.vue'

export type GeometryEditorError = WktErrorCode | 'wrongType'

export interface GeometryEditorLabels {
  /** Accessible name of the map. */
  map: string
  /** Button that starts drawing a point. */
  drawPoint: string
  /** Button that starts drawing a line. */
  drawLine: string
  /** Button that starts drawing a polygon. */
  drawPolygon: string
  /** Button that stops drawing without keeping an unfinished shape. */
  cancel: string
  /** Button that removes the shape. */
  clear: string
  /** Label of the WKT text field. */
  text: string
  /** Instruction while a point is being drawn. */
  hintPoint: string
  /** Instruction while a line is being drawn. */
  hintLine: string
  /** Instruction while a polygon is being drawn. */
  hintPolygon: string
  /** Error: the text is not WKT. */
  errorSyntax: string
  /** Error: a WKT type other than Point, LineString and Polygon. */
  errorUnsupported: string
  /** Error: a coordinate outside longitude ±180 or latitude ±90. */
  errorRange: string
  /** Error: a line with fewer than two positions or a ring with fewer than four. */
  errorTooFewPositions: string
  /** Error: a polygon ring whose last position differs from its first. */
  errorOpenRing: string
  /** Error: valid WKT of another type than `geometryType`; `{type}` is replaced by it. */
  errorWrongType: string
}

const props = withDefaults(
  defineProps<{
    /** The kind of shape this editor draws and accepts; WKT of another kind is reported as an error. */
    geometryType?: GeometryKind
    /** Shows the shape without tools and without editing, and makes the text field read-only. */
    readonly?: boolean
    /** Shows the WKT text field, which is also the way to enter a shape without a pointer. */
    showText?: boolean
    /** Style of the base map; see `MapView`. */
    styleUrl?: string
    /** Longitude and latitude the map starts at when there is no shape yet. */
    center?: Position
    /** Zoom the map starts at when there is no shape yet. */
    zoom?: number
    /** Strings of the component; any key left out keeps its English default. Pass translations. */
    labels?: Partial<GeometryEditorLabels>
    /** Strings of MapLibre's own controls; see `MapView`. */
    controlLabels?: Record<string, string>
  }>(),
  { geometryType: 'Polygon', readonly: false, showText: true, styleUrl: undefined, center: undefined, zoom: undefined, labels: () => ({}), controlLabels: undefined },
)

const emit = defineEmits<{
  /** The text became valid or invalid: the error code, or undefined when the text is empty or valid. Use it to block a form's submit. */
  validate: [error: GeometryEditorError | undefined]
}>()

/** The shape as WKT, in two dimensions: "POINT (11.35 46.49)". Drawing and editing write it; typing or setting it from outside redraws the shape. Empty text means no shape. */
const model = defineModel<string>({ default: '' })

const text = computed<GeometryEditorLabels>(() => ({
  map: 'Map',
  drawPoint: 'Draw point',
  drawLine: 'Draw line',
  drawPolygon: 'Draw polygon',
  cancel: 'Cancel drawing',
  clear: 'Clear',
  text: 'Geometry (WKT)',
  hintPoint: 'Click the map to place the point.',
  hintLine: 'Click to add positions, double-click or press Enter to finish, Escape to cancel.',
  hintPolygon: 'Click to add corners, click the first corner or press Enter to close the shape, Escape to cancel.',
  errorSyntax: 'This is not valid WKT. Example: POINT (11.35 46.49), longitude first.',
  errorUnsupported: 'Only POINT, LINESTRING and POLYGON are supported.',
  errorRange: 'Longitude must be between -180 and 180 and latitude between -90 and 90.',
  errorTooFewPositions: 'A line needs two positions and a polygon ring four.',
  errorOpenRing: 'The last position of a polygon ring must repeat the first.',
  errorWrongType: 'This editor takes a {type}.',
  ...props.labels,
}))

const toolOf: Record<GeometryKind, DrawTool> = { Point: 'point', LineString: 'linestring', Polygon: 'polygon' }
const tool = computed(() => toolOf[props.geometryType])
const toolLabel = computed(() => ({ Point: text.value.drawPoint, LineString: text.value.drawLine, Polygon: text.value.drawPolygon })[props.geometryType])
const hint = computed(() => ({ Point: text.value.hintPoint, LineString: text.value.hintLine, Polygon: text.value.hintPolygon })[props.geometryType])

const root = ref<HTMLElement>()
const map = shallowRef<MapLibreMap>()
let drawing: Drawing | undefined
let emitted: string | undefined
let disposed = false
const drawingTool = ref(false)
const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

const parsed = computed(() => parseWkt(model.value))
const geometry = computed<MapGeometry | undefined>(() => {
  const { geometry: found } = parsed.value
  return found?.type === props.geometryType ? found : undefined
})
const error = computed<GeometryEditorError | undefined>(() => {
  if (!model.value.trim() || parsed.value.error === 'empty') return undefined
  if (parsed.value.error) return parsed.value.error
  return geometry.value ? undefined : 'wrongType'
})
const errorMessage = computed(() => {
  const messages: Record<GeometryEditorError, string> = {
    empty: '',
    syntax: text.value.errorSyntax,
    unsupported: text.value.errorUnsupported,
    range: text.value.errorRange,
    tooFewPositions: text.value.errorTooFewPositions,
    openRing: text.value.errorOpenRing,
    wrongType: text.value.errorWrongType.replace('{type}', props.geometryType),
  }
  return error.value ? messages[error.value] : undefined
})
watch(error, (code) => emit('validate', code))

// Text that does not parse leaves the last good shape on the map while the field shows the error.
function sync() {
  if (!drawing || error.value) return
  drawing.show(geometry.value, tool.value)
  const found = geometry.value
  if (!found || !map.value) return
  const [west, south, east, north] = bboxOfGeometry(found)
  map.value.fitBounds([[west, south], [east, north]], { padding: 48, maxZoom: 15, duration: reducedMotion.value ? 0 : 400 })
}

async function attach(instance: MapLibreMap) {
  map.value = instance
  const created = await createDrawing(instance, root.value!, {
    editable: !props.readonly,
    onChange(changed) {
      emitted = changed ? toWkt(changed) : ''
      model.value = emitted
    },
    onIdle() {
      drawingTool.value = false
    },
  })
  if (disposed) return created.destroy()
  drawing = created
  sync()
}

watch(model, (value) => {
  if (value === emitted) return
  emitted = undefined
  sync()
})
watch(() => props.geometryType, sync)

function toggleTool() {
  if (drawingTool.value) {
    drawing?.cancel()
    drawingTool.value = false
  } else {
    drawing?.start(tool.value)
    drawingTool.value = true
  }
}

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
        :points="[]"
        :show-list="false"
        :fit-to-data="false"
        :selectable="false"
        :style-url="styleUrl"
        :center="center"
        :zoom="zoom"
        :labels="{ map: text.map }"
        :control-labels="controlLabels"
        @ready="attach"
      >
        <template
          v-if="!readonly"
          #toolbar
        >
          <Button
            size="sm"
            :variant="drawingTool ? 'primary' : 'secondary'"
            :aria-pressed="drawingTool"
            @click="toggleTool"
          >
            {{ drawingTool ? text.cancel : toolLabel }}
          </Button>
          <Button
            size="sm"
            :disabled="!geometry"
            @click="drawing?.clear()"
          >
            {{ text.clear }}
          </Button>
        </template>
      </MapView>
    </div>
    <p
      v-if="drawingTool"
      role="status"
      class="text-body-sm text-ink-muted"
    >
      {{ hint }}
    </p>
    <FormField
      v-if="showText"
      :label="text.text"
      :error="errorMessage"
    >
      <template #default="field">
        <textarea
          v-bind="field"
          v-model="model"
          rows="3"
          spellcheck="false"
          autocomplete="off"
          :readonly="readonly"
          :class="[
            'block w-full rounded-control border bg-surface px-2.5 py-2 font-mono text-body text-ink',
            errorMessage ? 'border-danger' : 'border-line',
            focusRing,
          ]"
        />
      </template>
    </FormField>
  </div>
</template>

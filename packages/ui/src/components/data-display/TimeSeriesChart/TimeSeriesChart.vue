<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { ChartLine, Loader2, RotateCcw, Table2 } from '@lucide/vue'
import { Chart } from 'chart.js'
import { computed, markRaw, onBeforeUnmount, onMounted, reactive, ref, shallowRef, useId, watch } from 'vue'
import type { TooltipModel } from 'chart.js'
import { focusRing, touchTarget } from '../../../utils/classes'
import { useMediaQuery } from '../../../utils/useMediaQuery'
import Button from '../../actions/Button/Button.vue'
import DataTable from '../DataTable/DataTable.vue'
import type { DataTableColumn } from '../DataTable/DataTable.vue'
import { buildConfig, ensureRegistered, ensureZoomRegistered, prepareSeries } from './chart'
import type { AxisPosition, OptionsInput, PreparedSeries } from './chart'
import { readTheme, resolveColour } from './theme'
import type { ChartTheme } from './theme'
import { sampleFormatter } from './timeAxis'

export interface TimeSeriesPoint {
  /** When the value was taken: a `Date`, a timestamp in milliseconds, or anything `new Date()` parses, such as an ISO string. */
  x: Date | number | string
  /** The measurement; `null` leaves a gap in the line instead of joining the neighbours. */
  y: number | null
}

export interface TimeSeries {
  /** Stable identifier; keeps the series' hidden state and table column when the data is replaced. */
  id: string
  /** Name in the legend, tooltip, table header and axis title; a user-facing string, pass a translation. */
  label: string
  /** Unit appended to tooltip and table values and shown in the axis title, e.g. `°C`. */
  unit?: string
  /** Any CSS colour, including `rgb(var(--color-chart-3))`; defaults to the next `--color-chart-*` token in series order. */
  colour?: string
  /** Side of the plot the series is read against; used with `axisPosition="default"`, where unset series alternate left and right. */
  axis?: 'left' | 'right'
  /** Samples in any order; they are sorted by time. */
  points: TimeSeriesPoint[]
}

export type TimeSeriesAxisPosition = AxisPosition

export interface TimeSeriesRange {
  /** Start of the visible window, a timestamp in milliseconds. */
  start: number
  /** End of the visible window, a timestamp in milliseconds. */
  end: number
}

const props = withDefaults(
  defineProps<{
    /** One line per entry; every series shares the time axis. */
    series: TimeSeries[]
    /** Accessible name of the chart, not drawn; also the caption of the table alternative. */
    label: string
    /** `default` puts each series on its own `axis` (alternating when unset), `all-left` and `all-right` put every series on one shared axis. */
    axisPosition?: TimeSeriesAxisPosition
    /** Enables drag-to-pan, pinch and Ctrl+wheel zoom and Shift+drag zoom on the time axis, plus the reset button; needs `chartjs-plugin-zoom`. */
    zoomable?: boolean
    /** Shows a spinner over the plot and marks it busy; the previous data stays visible underneath. */
    loading?: boolean
    /** Forces the y axis to start at zero instead of fitting the data. */
    beginAtZero?: boolean
    /** BCP 47 locale for dates and numbers; the browser's when unset. */
    locale?: string
    /** Text read by screen readers in place of the generated English summary; pass a translation. */
    summary?: string
    /** Hides the "Show as table" button for pages that offer their own table of the same data. */
    hideTableToggle?: boolean
    /** Label of the control that switches from the chart to the table. */
    showTableLabel?: string
    /** Label of the control that switches from the table back to the chart. */
    showChartLabel?: string
    /** Label of the button that undoes zoom and pan. */
    resetZoomLabel?: string
    /** How to zoom with a mouse, shown under a `zoomable` chart; the gestures are drag a range, Shift + drag, Ctrl + scroll. */
    zoomHint?: string
    /** How to zoom on a touch screen, shown instead of `zoomHint` on coarse pointers. */
    zoomHintTouch?: string
    /** Message announced and shown while `loading`. */
    loadingLabel?: string
    /** Message shown when no series has a value. */
    emptyLabel?: string
    /** Header of the date column in the table. */
    dateLabel?: string
    /** Text of a table cell whose value is missing. */
    missingLabel?: string
    /** Accessible name of the legend, whose entries show or hide a series. */
    legendLabel?: string
  }>(),
  {
    axisPosition: 'default',
    showTableLabel: 'Show as table',
    showChartLabel: 'Show as chart',
    resetZoomLabel: 'Reset zoom',
    zoomHint: 'Drag across the chart to zoom in · Shift + drag to pan · Ctrl + scroll to zoom',
    zoomHintTouch: 'Pinch or drag across the chart to zoom in',
    loadingLabel: 'Loading data',
    emptyLabel: 'No data for this period',
    dateLabel: 'Date',
    missingLabel: '–',
    legendLabel: 'Series',
  },
)

const emit = defineEmits<{
  /** The visible time window changed through zoom or pan; `range` holds its start and end. */
  zoom: [range: TimeSeriesRange]
  /** Zoom and pan were undone with the reset button or `resetZoom()`. */
  'reset-zoom': []
}>()

defineSlots<{
  /** Replaces the message shown when no series has a value, e.g. to explain the filter that led here. */
  empty?: () => unknown
}>()

/** Whether the chart or its table is shown; the table is the accessible equivalent of the canvas. */
const view = defineModel<'chart' | 'table'>('view', { default: 'chart' })

const root = ref<HTMLElement>()
const canvas = ref<HTMLCanvasElement>()
const chart = shallowRef<Chart<'line'>>()
const summaryId = useId()
const tableId = useId()

const wide = useMediaQuery('(min-width: 768px)')
const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

const hiddenIds = ref(new Set<string>())
const zoomed = ref(false)
const colours = ref<string[]>([])
let theme: ChartTheme | undefined

const tooltip = reactive({
  visible: false,
  left: 0,
  top: 0,
  flip: false,
  title: '',
  rows: [] as { key: string; label: string; value: string; colour: string }[],
})

const numberFormat = computed(() => new Intl.NumberFormat(props.locale, { maximumFractionDigits: 2 }))
const withUnit = (value: number | null, unit?: string) => {
  if (value === null) return props.missingLabel
  const text = numberFormat.value.format(value)
  return unit ? `${text} ${unit}` : text
}

function refreshTheme() {
  if (!root.value) return
  const el = root.value
  theme = readTheme(el)
  colours.value = props.series.map((s, i) => (s.colour ? resolveColour(el, s.colour) : (theme!.palette[i % theme!.palette.length] ?? '')))
}

const prepared = computed<PreparedSeries[]>(() => prepareSeries(props.series, props.axisPosition, colours.value, hiddenIds.value))
const hasData = computed(() => prepared.value.some((s) => s.samples.some((p) => p.y !== null)))
const showEmpty = computed(() => !props.loading && !hasData.value)

function onTooltip({ tooltip: model }: { tooltip: TooltipModel<'line'> }) {
  if (model.opacity === 0 || !model.dataPoints?.length) {
    tooltip.visible = false
    return
  }
  const format = sampleFormatter(props.locale, prepared.value.flatMap((s) => s.samples.map((p) => p.x)))
  const first = model.dataPoints[0]!.raw as { x: number }
  tooltip.title = format(first.x)
  tooltip.rows = model.dataPoints.map((point) => {
    const series = prepared.value[point.datasetIndex]
    return {
      key: series?.id ?? String(point.datasetIndex),
      label: series?.label ?? point.dataset.label ?? '',
      value: withUnit((point.raw as { y: number | null }).y, series?.unit),
      colour: series?.colour ?? '',
    }
  })
  tooltip.left = model.caretX
  tooltip.top = model.caretY
  tooltip.flip = model.caretX > (chart.value?.width ?? 0) / 2
  tooltip.visible = true
}

function optionsInput(): OptionsInput {
  return {
    series: prepared.value,
    theme: theme!,
    locale: props.locale,
    wide: wide.value,
    animate: !reducedMotion.value,
    beginAtZero: !!props.beginAtZero,
    zoomable: !!props.zoomable,
    onTooltip,
    onZoom(range, changed) {
      zoomed.value = changed
      if (changed) emit('zoom', range)
    },
  }
}

async function sync() {
  if (!chart.value || !theme) return
  if (props.zoomable) await ensureZoomRegistered()
  const instance = chart.value
  const config = buildConfig(optionsInput())
  instance.data.datasets = config.data.datasets
  instance.options = config.options!
  instance.update(reducedMotion.value ? 'none' : undefined)
}

onMounted(async () => {
  if (!canvas.value) return
  refreshTheme()
  ensureRegistered()
  if (props.zoomable) await ensureZoomRegistered()
  if (!canvas.value) return
  chart.value = markRaw(new Chart(canvas.value, buildConfig(optionsInput())))
})

onBeforeUnmount(() => {
  chart.value?.destroy()
  chart.value = undefined
})

watch(
  () => [props.series, props.axisPosition, props.locale, props.beginAtZero, props.zoomable, hiddenIds.value, wide.value, reducedMotion.value],
  () => {
    refreshTheme()
    void sync()
  },
  { deep: true },
)
watch(chart, () => void sync())

function toggleSeries(id: string) {
  const next = new Set(hiddenIds.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  hiddenIds.value = next
}

function resetZoom() {
  ;(chart.value as unknown as { resetZoom?: () => void } | undefined)?.resetZoom?.()
  zoomed.value = false
  emit('reset-zoom')
}

defineExpose({
  /** Restores the full time window, like the reset button. */
  resetZoom,
})

const numbers = (series: PreparedSeries) => series.samples.filter((p) => p.y !== null) as { x: number; y: number }[]

const summaryText = computed(() => {
  if (props.summary) return props.summary
  const format = sampleFormatter(props.locale, prepared.value.flatMap((s) => s.samples.map((p) => p.x)))
  const parts = prepared.value.map((series) => {
    const values = numbers(series)
    if (!values.length) return `${series.label}: no data.`
    const ys = values.map((p) => p.y)
    const last = values[values.length - 1]!
    return `${series.label}: ${values.length} values from ${format(values[0]!.x)} to ${format(last.x)}, lowest ${withUnit(Math.min(...ys), series.unit)}, highest ${withUnit(Math.max(...ys), series.unit)}, latest ${withUnit(last.y, series.unit)}.`
  })
  return `${props.label}. ${parts.join(' ')}`
})

const tableColumns = computed<DataTableColumn[]>(() => [
  { key: 'date', label: props.dateLabel, mobile: 'title' },
  ...prepared.value.map((series, index) => ({
    key: `value-${index}`,
    label: series.unit ? `${series.label} (${series.unit})` : series.label,
    mobile: 'field' as const,
  })),
])

const tableRows = computed(() => {
  const format = sampleFormatter(props.locale, prepared.value.flatMap((s) => s.samples.map((p) => p.x)))
  const rows = new Map<number, Record<string, unknown>>()
  prepared.value.forEach((series, index) => {
    for (const point of series.samples) {
      const row = rows.get(point.x) ?? { id: String(point.x), date: format(point.x) }
      row[`value-${index}`] = withUnit(point.y, series.unit)
      rows.set(point.x, row)
    }
  })
  return [...rows.entries()].sort(([a], [b]) => a - b).map(([, row]) => row)
})

const toggleLabel = computed(() => (view.value === 'chart' ? props.showTableLabel : props.showChartLabel))
</script>

<template>
  <div
    ref="root"
    class="flex flex-col gap-3 md:grid md:grid-cols-[1fr_auto] md:gap-x-4"
  >
    <p
      :id="summaryId"
      class="sr-only"
    >
      {{ summaryText }}
    </p>

    <ul
      v-show="view === 'chart'"
      class="order-3 m-0 flex list-none flex-wrap gap-x-1 gap-y-1 p-0 md:order-none"
      :aria-label="legendLabel"
    >
      <li
        v-for="(item, index) in series"
        :key="item.id"
      >
        <button
          type="button"
          :aria-pressed="!hiddenIds.has(item.id)"
          :class="[
            'inline-flex items-center gap-1.5 rounded-control px-1.5 py-0.5 text-body-sm text-ink-muted transition-colors hover:bg-surface-muted',
            hiddenIds.has(item.id) ? 'line-through opacity-60' : '',
            focusRing,
            touchTarget,
          ]"
          @click="toggleSeries(item.id)"
        >
          <span
            class="size-2.5 shrink-0 rounded-inner"
            :style="{ backgroundColor: colours[index] }"
            aria-hidden="true"
          />
          {{ item.label }}
        </button>
      </li>
    </ul>

    <div class="order-1 flex flex-wrap items-center gap-2 md:order-none md:col-start-2 md:row-start-1 md:justify-end">
      <Button
        v-if="zoomable && zoomed && view === 'chart'"
        size="xs"
        @click="resetZoom"
      >
        <template #leading>
          <RotateCcw
            class="size-3.5"
            aria-hidden="true"
          />
        </template>
        {{ resetZoomLabel }}
      </Button>
      <Button
        v-if="!hideTableToggle"
        size="xs"
        :aria-pressed="view === 'table'"
        :aria-controls="tableId"
        @click="view = view === 'chart' ? 'table' : 'chart'"
      >
        <template #leading>
          <Table2
            v-if="view === 'chart'"
            class="size-3.5"
            aria-hidden="true"
          />
          <ChartLine
            v-else
            class="size-3.5"
            aria-hidden="true"
          />
        </template>
        {{ toggleLabel }}
      </Button>
    </div>

    <div
      v-show="view === 'chart'"
      class="relative order-2 h-60 md:order-none md:col-span-2 md:h-80"
      :aria-busy="loading || undefined"
    >
      <canvas
        ref="canvas"
        role="img"
        :aria-label="label"
        :aria-describedby="summaryId"
        :class="['block size-full touch-pan-y', showEmpty ? 'invisible' : '']"
      />
      <div
        v-if="tooltip.visible && !showEmpty"
        :class="[
          'pointer-events-none absolute z-10 min-w-32 rounded-control border border-line bg-surface px-2.5 py-2 text-body-sm text-ink',
          tooltip.flip ? '-translate-x-full' : '',
        ]"
        :style="{ left: `${tooltip.left + (tooltip.flip ? -12 : 12)}px`, top: `${Math.max(0, tooltip.top - 16)}px` }"
        aria-hidden="true"
      >
        <p class="m-0 mb-1 text-caption text-ink-muted">
          {{ tooltip.title }}
        </p>
        <p
          v-for="row in tooltip.rows"
          :key="row.key"
          class="m-0 flex items-center gap-1.5 whitespace-nowrap"
        >
          <span
            class="size-2.5 shrink-0 rounded-inner"
            :style="{ backgroundColor: row.colour }"
          />
          <span class="text-ink-muted">{{ row.label }}</span>
          <span class="ml-auto pl-3 font-bold">{{ row.value }}</span>
        </p>
      </div>
      <div
        v-if="showEmpty"
        class="absolute inset-0 flex items-center justify-center rounded-control border border-line px-4 text-center text-body text-ink-muted"
      >
        <slot name="empty">
          {{ emptyLabel }}
        </slot>
      </div>
      <div
        v-if="loading"
        role="status"
        class="absolute inset-0 flex items-center justify-center gap-2 bg-surface/70 text-body text-ink-muted"
      >
        <Loader2
          class="size-4 motion-safe:animate-spin"
          aria-hidden="true"
        />
        {{ loadingLabel }}
      </div>
    </div>

    <p
      v-if="zoomable && view === 'chart' && !showEmpty"
      class="order-last m-0 text-caption text-ink-muted md:order-none md:col-span-2"
    >
      <span class="pointer-coarse:hidden">{{ zoomHint }}</span>
      <span class="hidden pointer-coarse:inline">{{ zoomHintTouch }}</span>
    </p>

    <div
      v-if="view === 'table'"
      :id="tableId"
      class="order-2 max-h-96 overflow-y-auto md:order-none md:col-span-2"
      role="region"
      :aria-label="label"
      tabindex="0"
    >
      <DataTable
        :columns="tableColumns"
        :rows="tableRows"
        row-key="id"
        :caption="label"
        dense
        min-width="min-w-0"
      />
    </div>
  </div>
</template>

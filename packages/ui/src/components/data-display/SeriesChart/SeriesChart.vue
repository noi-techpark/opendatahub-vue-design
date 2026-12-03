<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import { focusRing } from '../../../utils/classes'
import { useElementSize } from '../../../utils/useElementSize'
import { useChartGestures } from './composables/useChartGestures'
import { useChartLayout } from './composables/useChartLayout'
import { useChartReadout } from './composables/useChartReadout'
import { useChartSeries } from './composables/useChartSeries'
import { useChartSummary } from './composables/useChartSummary'
import { clampTime } from './model/cursor'
import { legendIsWide, nearestEntries } from './model/entries'
import type { LegendEntry } from './model/entries'
import { legendValues } from './model/labels'
import { seriesNames } from './model/names'
import type { ChartProps } from './model/props'
import { createChartText } from './model/text'
import type { LabelKey, Named, SeriesChartLabels } from './model/text'
import type { ChartGaps, ChartRange, ChartSeries } from './model/types'
import ChartBandLanes from './parts/ChartBandLanes.vue'
import ChartLegend from './parts/ChartLegend.vue'
import ChartMarker from './parts/ChartMarker.vue'
import ChartSummaryTable from './parts/ChartSummaryTable.vue'
import ChartTimeAxis from './parts/ChartTimeAxis.vue'
import ChartTooltip from './parts/ChartTooltip.vue'
import ChartYAxes from './parts/ChartYAxes.vue'

const props = withDefaults(
  defineProps<{
    /** What to draw: number series as lines against the axis of their unit (at most two units), text series as lanes of coloured state spans. A series keeps the colour and marker of its `styleIndex`, or of its position in the list. */
    series: readonly ChartSeries[]
    /** The window of time shown, both ends in milliseconds since the epoch. Values outside it are not drawn; a line is cut at its edges. */
    range: ChartRange
    /** The present, in milliseconds since the epoch: a dashed line there and a shade over what follows, for forecasts. Nothing is drawn unless it falls inside the range and before its end. */
    now?: number
    /** Marks the chart busy. While no series has a value in the range the `loading` slot shows; once values are drawn they stay, dimmed, until the new ones arrive. */
    loading?: boolean
    /** Replaces the chart with this already-worded message, or with the `error` slot. */
    error?: string
    /** How a line crosses the time between two values: `break` leaves it open past the series' gap threshold, `hold` keeps each value until the next as a step line, `connect` draws a straight segment however long the pause. `hold` and `connect` dot the values on the line while they are few enough for its width and it is not decimated, and state lanes follow the same rule: with `break` a state lasts at most until the gap threshold, otherwise until the next state. */
    gaps?: ChartGaps
    /** Dots the values on every line, or on none, in place of the rule of `gaps`: only `hold` and `connect` dot them. A line drawn decimated or with the values less than 6 px apart on average is not dotted either way. */
    dots?: boolean
    /** Makes the chart as tall as its container instead of 200 px of plot, so a tile or panel of a set height is filled and nothing inside scrolls. The container needs a definite height: in one of automatic height the plot is the 96 px minimum. The plot never gets shorter than 96 px, and a container below what that needs overflows. The legend and the line of values take their room first, and the line of values keeps room for two lines so a reading rarely moves the plot; one that wraps further, or the first touch on a screen that hovers, does. */
    fill?: boolean
    /** Leaves out of the legend the parts of the name every series shares, the data type and the station, for a page that writes them once as a title (`sharedNames` reads them). Each entry keeps what differs. Left off, each entry names its series whole; either way, when two entries would still read the same, `code` and then `provider` are added to all of them. */
    distinctLegend?: boolean
    /** Shows the latest value of each series in its legend entry, and from 640 px of chart width the lowest and highest value of the range as well. The width is the chart's own, not the screen's. */
    legendValues?: boolean
    /** Shows the line that counts the values under the plot. The count stays in the table for screen readers. */
    showCount?: boolean
    /** Keeps the line of values under the legend on a desktop too, where the tooltip reads them as well; it is always there on a narrow screen and after a touch. */
    valueRow?: boolean
    /** Strings the chart writes itself; any key left out keeps its English default. Pass translations. */
    labels?: Partial<SeriesChartLabels>
    /** BCP 47 locale of numbers, dates and tick labels; the browser's when unset. */
    locale?: string
    /** Writes a moment in the readings, the table and the state spans, in place of the locale's short date and time; for a page that writes every date in one fixed form. */
    formatDateTime?: (ms: number) => string
  }>(),
  {
    now: undefined,
    loading: false,
    error: undefined,
    gaps: 'break',
    dots: undefined,
    fill: false,
    distinctLegend: false,
    legendValues: false,
    showCount: true,
    valueRow: false,
    labels: () => ({}),
    locale: undefined,
    formatDateTime: undefined,
  },
)

defineSlots<{
  /** Replaces the status line shown while the first values load. */
  loading?: () => unknown
  /** Replaces the message shown when no series has a value in the range. */
  empty?: () => unknown
  /** Replaces the message shown when the chart has no series at all. */
  'no-series'?: () => unknown
  /** Replaces the message shown for `error`; receives it as `message`. */
  error?: (props: { message: string }) => unknown
}>()

const text = computed(() => createChartText({ labels: props.labels, locale: props.locale, formatDateTime: props.formatDateTime }))
const t = (key: LabelKey, named?: Named) => text.value.t(key, named)
const raw = (key: keyof SeriesChartLabels) => text.value.raw(key)

const clipId = useId()
// A line on the lowest or highest gridline keeps the half of its stroke and
// its dots that fall past the plot
const CLIP_BLEED = 4
const root = ref<HTMLElement>()
const host = ref<HTMLElement>()
// The legend adapts to the chart's width, not the screen's; the plot to its host
const rootSize = useElementSize(root)
const hostSize = useElementSize(host)

// Every series keeps the style of its place in the list, hidden or not
const styled = computed(() => props.series.map((s, i) => ({ ...s, styleIndex: s.styleIndex ?? i })))
/** Keys of the series hidden from the plot, which the legend hides and shows again; the chart keeps them itself when this is not bound. A key of no series in `series` hides nothing. */
const hiddenKeys = defineModel<string[]>('hidden', { default: () => [] })
const hidden = computed(() => {
  const listed = new Set(props.series.map((s) => s.key))
  return new Set(hiddenKeys.value.filter((key) => listed.has(key)))
})
// The one singled out in the legend
const highlighted = ref<string>()
// A bound list keeps the keys of series the chart does not have now, so a
// series that comes back stays hidden
const toggle = (key: string) => {
  const keys = hiddenKeys.value
  hiddenKeys.value = keys.includes(key) ? keys.filter((k) => k !== key) : [...keys, key]
}
const showAll = () => {
  hiddenKeys.value = []
}

// The props with other series, read by getters so each part follows them
const propsWith = (series: () => ChartProps['series']): ChartProps => ({
  get series() {
    return series()
  },
  get range() {
    return props.range
  },
  get now() {
    return props.now
  },
  get loading() {
    return props.loading
  },
  get error() {
    return props.error
  },
  get valueRow() {
    return props.valueRow
  },
  get gaps() {
    return props.gaps
  },
  get dots() {
    return props.dots
  },
  get fill() {
    return props.fill
  },
})
const allProps = propsWith(() => styled.value)
const shownProps = propsWith(() => styled.value.filter((s) => !hidden.value.has(s.key)))

const listed = useChartSeries(allProps)
const series = useChartSeries(shownProps)
const state = computed(() => (series.state.value === 'no-series' ? listed.state.value : series.state.value))
const layout = useChartLayout(shownProps, series, hostSize, text)
const { width, height, top, axisY, ml, mr, plotW, plotH, x, axes, lanes, lines, ticks, nowX } = layout

// The line singled out is drawn last, over the others, which fade
const drawnLines = computed(() => {
  const key = highlighted.value
  if (key == null) return lines.value
  return [...lines.value.filter((l) => l.key !== key), ...lines.value.filter((l) => l.key === key)]
})
const names = computed(() => seriesNames(styled.value, t, { distinct: props.distinctLegend }))
const readout = useChartReadout(series, layout, text, names)
const { cursor, cursorX, cursorTime, cursorMarks, legendEntries, readings, valueText } = readout
const { hiddenNames, countText, summaryCaption, summaryRows } = useChartSummary(shownProps, series, layout, text, names)
const {
  hoverable,
  pointing,
  touched,
  liveReading,
  pointerY,
  tooltip,
  tooltipSide,
  showTooltip,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerEnter,
  endGesture,
  onKeyDown,
} = useChartGestures(props, layout, readout)

// Every series the legend lists, hidden ones too
const legendList = computed<LegendEntry[]>(() =>
  listed.drawnEntries.value.map((e) => ({
    key: e.series.key,
    kind: e.series.kind,
    style: e.style,
    text: names.value.texts.get(e.series.key)!,
    values: props.legendValues ? legendValues(e.series, props.range, text.value.locale, t) : undefined,
  })),
)
const legendWide = ref(false)
watch(() => rootSize.width.value, (width) => (legendWide.value = legendIsWide(width, legendWide.value)), { immediate: true })
const legendLabels = computed(() => ({
  legend: t('legendLabel'),
  filter: t('legendFilter'),
  none: t('legendNone'),
  shown: text.value.t('legendShown', {
    shown: String(legendList.value.length - hidden.value.size),
    count: String(legendList.value.length),
  }),
  showAll: t('legendShowAll'),
}))

// A crowded chart reads the series nearest the pointer and counts the others
const readEntries = computed(() => nearestEntries(legendEntries.value, cursorMarks.value, pointerY.value))
const readMore = computed(() => {
  const more = legendEntries.value.length - readEntries.value.length
  return more > 0 ? text.value.t('tooltipMore', { count: String(more) }) : undefined
})

const tableHeaders = computed(() => ({
  series: t('tableSeries'),
  count: t('tableCount'),
  range: t('tableRange'),
  latest: t('tableLatest'),
}))
</script>

<template>
  <div
    ref="root"
    class="flex min-w-0 flex-col gap-2"
    :class="{ 'h-full min-h-0': fill }"
    :aria-busy="loading"
    data-testid="series-chart"
    :data-state="state"
  >
    <template v-if="state === 'error'">
      <slot name="error" :message="error ?? ''">
        <p role="alert" class="rounded-inner bg-danger-soft px-3 py-2 text-body-sm text-danger">{{ error }}</p>
      </slot>
    </template>
    <template v-else-if="state === 'no-series'">
      <slot name="no-series">
        <p class="text-body-sm text-ink-muted">{{ t('noSeries') }}</p>
      </slot>
    </template>

    <template v-else>
      <ChartLegend
        :entries="legendList"
        :hidden="hidden"
        :readout="state === 'ready' && (valueRow || !hoverable || touched)"
        :readout-entries="readEntries"
        :more="readMore"
        :readings="readings"
        :time="cursorTime"
        :hint="t('hint')"
        :wide="legendWide"
        :fill="fill"
        :labels="legendLabels"
        @toggle="toggle"
        @highlight="highlighted = $event"
        @show-all="showAll"
      />

      <template v-if="state === 'loading'">
        <slot name="loading">
          <p role="status" class="animate-pulse py-8 text-center text-body-sm text-ink-muted motion-reduce:animate-none">
            {{ t('loading') }}
          </p>
        </slot>
      </template>
      <template v-else-if="state === 'empty'">
        <slot name="empty">
          <p class="py-8 text-center text-body-sm text-ink-muted">{{ t('noValues') }}</p>
        </slot>
      </template>

      <template v-else>
        <div ref="host" class="relative w-full" :class="{ 'min-h-0 flex-1': fill }">
          <svg
            :width="width"
            :height="height"
            :viewBox="`0 0 ${width} ${height}`"
            class="block touch-pan-y select-none rounded-inner outline-none"
            :class="[{ 'opacity-60': loading }, focusRing]"
            role="slider"
            tabindex="0"
            aria-orientation="horizontal"
            :aria-label="t('cursorLabel')"
            :aria-valuemin="range.from"
            :aria-valuemax="range.to"
            :aria-valuenow="clampTime(cursor ?? range.to, range)"
            :aria-valuetext="valueText"
            data-testid="series-chart-plot"
            @pointerdown="onPointerDown"
            @pointermove="onPointerMove"
            @pointerup="onPointerUp"
            @pointercancel="endGesture"
            @pointerenter="onPointerEnter"
            @pointerleave="pointing = false"
            @focus="showTooltip"
            @blur="pointing = false"
            @keydown="onKeyDown"
          >
            <defs>
              <clipPath :id="clipId">
                <rect :x="ml" :y="top - CLIP_BLEED" :width="plotW" :height="plotH + 2 * CLIP_BLEED" />
              </clipPath>
            </defs>

            <g v-if="nowX != null" data-testid="series-chart-now">
              <rect :x="nowX" :y="top" :width="Math.max(0, width - mr - nowX)" :height="axisY - top" class="fill-surface-muted" />
              <line :x1="nowX" :x2="nowX" :y1="top - 4" :y2="axisY" class="stroke-ink-muted" stroke-dasharray="4 3" />
              <text :x="nowX + 4" :y="top - 6" class="fill-ink text-2xs font-semibold">
                {{ t('now') }}
              </text>
            </g>

            <ChartYAxes :axes="axes" :width="width" :top="top" :ml="ml" :mr="mr" />

            <g :clip-path="`url(#${clipId})`">
              <path
                v-for="line in drawnLines"
                :key="line.key"
                :d="line.d"
                fill="none"
                :class="[line.style.stroke, { 'opacity-15': highlighted != null && line.key !== highlighted }]"
                :stroke-dasharray="line.style.dash"
                :stroke-width="line.key === highlighted ? 2.5 : 1.5"
                stroke-linejoin="round"
                stroke-linecap="round"
                data-testid="series-chart-line"
              />
              <g
                v-for="line in drawnLines"
                :key="`dots-${line.key}`"
                :class="[line.style.stroke, { 'opacity-15': highlighted != null && line.key !== highlighted }]"
                class="fill-surface"
                stroke-width="1.25"
                data-testid="series-chart-dots"
              >
                <circle v-for="(dot, i) in line.dots" :key="i" :cx="dot.x" :cy="dot.y" r="2.25" />
              </g>
            </g>

            <ChartBandLanes :lanes="lanes" :ml="ml" />

            <ChartTimeAxis :ticks="ticks" :x="x" :axis-y="axisY" :width="width" :ml="ml" :mr="mr" />

            <g v-if="cursorX != null" data-testid="series-chart-cursor">
              <line :x1="cursorX" :x2="cursorX" :y1="top" :y2="axisY" class="stroke-ink" stroke-dasharray="3 3" />
              <g :clip-path="`url(#${clipId})`">
                <ChartMarker
                  v-for="mark in cursorMarks"
                  :key="mark.key"
                  :shape="mark.style.marker"
                  :x="mark.x"
                  :y="mark.y"
                  :class="mark.style.fill"
                  class="stroke-surface"
                  stroke-width="1.5"
                />
              </g>
            </g>
          </svg>
          <ChartTooltip
            v-if="tooltip != null"
            :style="tooltip"
            :entries="readEntries"
            :readings="readings"
            :time="cursorTime"
            :side="tooltipSide"
            :more="readMore"
            :with-detail="raw('tooltipWithDetail')"
            :with-value="raw('tooltipValue')"
          />
        </div>

        <p class="sr-only" aria-live="polite" data-testid="series-chart-live">
          {{ liveReading }}
        </p>
        <p v-if="showCount" class="text-caption text-ink-muted" data-testid="series-chart-count">
          {{ countText }}
        </p>
        <p v-if="hiddenNames" class="text-caption text-ink-muted" data-testid="series-chart-hidden">
          {{ text.t('hiddenUnits', { series: hiddenNames }) }}
        </p>
        <ChartSummaryTable :caption="summaryCaption" :rows="summaryRows" :headers="tableHeaders" />
      </template>
    </template>
  </div>
</template>

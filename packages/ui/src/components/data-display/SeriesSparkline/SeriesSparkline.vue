<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { computed } from 'vue'
import { formatValue, summarizeNumbers } from '../SeriesChart/model/labels'
import { finiteNumbers } from '../SeriesChart/model/lines'
import { seriesStyle } from '../SeriesChart/model/seriesStyle'
import { fill } from '../SeriesChart/model/text'
import type { ChartGaps, ChartRange, NumberPoint } from '../SeriesChart/model/types'
import type { SeriesSparklineLabels } from './labels'
import { defaultSeriesSparklineLabels } from './labels'
import { sparklinePath } from './sparkline'

const props = withDefaults(
  defineProps<{
    /** The values of the series in time order; undefined until they are loaded, which shows a placeholder bar. */
    points?: readonly NumberPoint[]
    /** The window of time the line spans; values outside it are not drawn. */
    range: ChartRange
    /** Seconds between two values. With `gaps: 'break'`, a gap longer than twice this, or than three times the median step, breaks the line. */
    period: number
    /**
     * How the line crosses the time between two values, as in `SeriesChart`: `break` leaves a gap open, `hold` keeps
     * each value until the next one as a step line, `connect` joins every two values. Unlike the chart, a sparkline
     * never dots the values: at its size the dots would hide the line.
     */
    gaps?: ChartGaps
    /** What the line is of, read by a screen reader with its numbers. A user-facing string: pass a translation. */
    label: string
    /** Unit written after the numbers a screen reader reads. */
    unit?: string
    /** The values could not be loaded, or the series is not a number: shows a dash that says so. */
    failed?: boolean
    /** Position of the series in the whole page, so the line has the colour its chart and swatch have. */
    styleIndex?: number
    /** The strings the sparkline writes; any left out keeps its English default. */
    labels?: Partial<SeriesSparklineLabels>
    /** BCP 47 locale of the numbers a screen reader reads; the browser's when unset. */
    locale?: string
  }>(),
  { points: undefined, gaps: 'break', unit: '', failed: false, styleIndex: 0, labels: () => ({}), locale: undefined },
)

const text = computed(() => ({ ...defaultSeriesSparklineLabels, ...props.labels }))

const finite = computed(() => (props.points == null ? undefined : finiteNumbers(props.points)))

const summary = computed(() => (finite.value == null ? undefined : summarizeNumbers(finite.value, props.range)))

const state = computed(() => {
  if (props.failed) return 'failed'
  if (finite.value == null) return 'pending'
  return summary.value == null ? 'empty' : 'ready'
})

const path = computed(() => (finite.value == null ? '' : sparklinePath(finite.value, props.range, props.period, props.gaps)))

const description = computed(() => {
  const s = summary.value
  if (s == null) return ''
  const show = (value: number) => formatValue(value, props.unit, props.locale)
  return fill(text.value.description, { label: props.label, min: show(s.min), max: show(s.max), latest: show(s.latest.value) })
})

const stroke = computed(() => seriesStyle(props.styleIndex).stroke)
</script>

<template>
  <span class="inline-flex h-6 w-full min-w-16 items-center" data-testid="series-sparkline" :data-state="state">
    <span v-if="state === 'pending'" class="h-1 w-full animate-pulse rounded-inner bg-line"></span>
    <span v-else-if="state === 'ready'" class="contents">
      <svg viewBox="0 0 100 24" preserveAspectRatio="none" class="size-full" role="img" :aria-label="description">
        <path
          :d="path"
          fill="none"
          :class="stroke"
          stroke-width="1.5"
          stroke-linejoin="round"
          stroke-linecap="round"
          vector-effect="non-scaling-stroke"
        />
      </svg>
    </span>
    <span v-else :title="state === 'failed' ? text.failed : undefined">
      <span aria-hidden="true">–</span>
      <span class="sr-only">{{ state === 'failed' ? text.failed : text.empty }}</span>
    </span>
  </span>
</template>

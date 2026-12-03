// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { computed, type Ref } from 'vue'
import { bandTintIndex, labelFits } from '../model/bands'
import { formatTick } from '../model/labels'
import { countInRange, createArrayMemo, extent, lineRuns, lowerBound } from '../model/lines'
import type { LineRuns } from '../model/lines'
import type { ChartProps } from '../model/props'
import { alignedScale, floorAtZero, niceScale, withHeadroom } from '../model/scales'
import { bandTint } from '../model/seriesStyle'
import type { ChartText, Translate } from '../model/text'
import { timeTicks } from '../model/timeTicks'
import type { NumberPoint, NumberSeries, StringSeries } from '../model/types'
import type { ChartSeriesModel, Entry } from './useChartSeries'

export const LANE_HEIGHT = 20
const PLOT_HEIGHT = 200
// The least a plot filling its container shrinks to, below which a line cannot be read
export const MIN_PLOT_HEIGHT = 96
const AXIS_HEIGHT = 22
// Between the plot and the first lane of text series, less after a plot-less chart
const LANES_GAP_WITH_PLOT = 18
const LANES_GAP_WITHOUT_PLOT = 14
// Space the last lane's label leaves below it, which the time axis sits inside of
const LANE_TAIL = 14
const LANE_STEP = LANE_HEIGHT + 18
const PX_PER_BUCKET = 2
// The values of a line are dotted while they lie at least this far apart on
// average, so the dots never merge into a second, thicker line
const PX_PER_DOT = 6
// Generous widths of a character, so labels never run into each other
const TICK_CHAR_PX = 7.2
const SEGMENT_CHAR_PX = 7.5

/**
 * Where everything sits in the plot: margins from the axis labels, the y
 * axes per unit, the time scale, the lines, the lanes of text bands and the
 * time ticks.
 */
export const useChartLayout = (
  props: ChartProps,
  series: ChartSeriesModel,
  host: { width: Ref<number>; height: Ref<number> },
  text: Ref<ChartText>,
) => {
  const t: Translate = (key, named) => text.value.t(key, named)
  const locale = computed(() => text.value.locale)
  const { groups, lineEntries, bandEntries, clipped, segmentsOf, drawKey } = series
  const runsMemo = createArrayMemo<LineRuns>()

  const width = computed(() => Math.max(240, Math.round(host.width.value)))
  const hasLines = computed(() => groups.value.units.length > 0)
  const nowShown = computed(() => series.inRange(props.now) && props.now < props.range.to)
  const top = computed(() => (hasLines.value || nowShown.value ? 22 : 4))
    const lanesGap = computed(() => (hasLines.value ? LANES_GAP_WITH_PLOT : LANES_GAP_WITHOUT_PLOT))
  // Height of what sits below the plot: the lanes of text series
  const below = computed(() => (bandEntries.value.length === 0 ? 0 : lanesGap.value + bandEntries.value.length * LANE_STEP - LANE_TAIL))
  // A chart that fills its container gives the plot what the axes and lanes leave
  const plotH = computed(() => {
    if (!hasLines.value) return 0
    if (!props.fill) return PLOT_HEIGHT
    return Math.max(MIN_PLOT_HEIGHT, Math.floor(host.height.value - top.value - below.value - AXIS_HEIGHT))
  })
  const tickCount = computed(() => Math.max(2, Math.floor(plotH.value / 45)))

  // The right axis takes as many steps as the left one, so its ticks sit on
  // the left axis' gridlines
  const axes = computed(() => {
    let intervals = 0
    return groups.value.units.map((unit, index) => {
      const values = lineEntries.value.filter((e) => e.series.unit === unit).flatMap(clipped)
      const { min, max } = extent(values)
      const room = withHeadroom(floorAtZero(min, max), max)
      const scale = index === 0 ? niceScale(room.min, room.max, tickCount.value) : alignedScale(room.min, room.max, intervals)
      intervals = scale.ticks.length - 1
      const span = scale.hi - scale.lo || 1
      return {
        unit,
        name: unit,
        side: index === 0 ? ('left' as const) : ('right' as const),
        scale,
        labels: scale.ticks.map((v) => formatTick(v, scale.step, locale.value)),
        y: (v: number) => top.value + plotH.value - ((v - scale.lo) / span) * plotH.value,
      }
    })
  })

  const marginFor = (side: 'left' | 'right') => {
    const axis = axes.value.find((a) => a.side === side)
    if (axis == null) return 12
    const longest = Math.max(axis.name.length, ...axis.labels.map((l) => l.length))
    return Math.max(28, Math.ceil(longest * TICK_CHAR_PX) + 12)
  }

  const ml = computed(() => marginFor('left'))
  const mr = computed(() => marginFor('right'))
  const plotW = computed(() => Math.max(1, width.value - ml.value - mr.value))

  const lanesTop = computed(() => top.value + plotH.value + lanesGap.value)
  const axisY = computed(() => top.value + plotH.value + below.value)
  const height = computed(() => axisY.value + AXIS_HEIGHT)

  const x = (time: number) => ml.value + ((time - props.range.from) / Math.max(1, props.range.to - props.range.from)) * plotW.value

  const axisFor = (unit: string) => axes.value.find((a) => a.unit === unit)

  // Each value in the range, when the policy dots them, the line is drawn
  // whole and the values are few enough for the width
  const dotsOf = (e: Entry<NumberSeries>, decimated: boolean): NumberPoint[] => {
    const points = e.series.points
    if (!(props.dots ?? e.policy.dots) || decimated || countInRange(points, props.range) > plotW.value / PX_PER_DOT) return []
    return points.slice(lowerBound(points, props.range.from), lowerBound(points, props.range.to + 1))
  }

  const lines = computed(() => {
    const buckets = Math.max(10, Math.floor(plotW.value / PX_PER_BUCKET))
    return lineEntries.value.map((e) => {
      const axis = axisFor(e.series.unit)
      const { runs, decimated } = runsMemo(e.series.points, `${drawKey.value}|${buckets}`, () =>
        lineRuns(clipped(e), e.policy.threshold, buckets),
      )
      const dots = axis ? dotsOf(e, decimated).map((p) => ({ x: x(p.t), y: axis.y(p.value) })) : []
      return {
        key: e.series.key,
        style: e.style,
        decimated,
        d: axis ? e.policy.path(runs, x, axis.y) : '',
        dots,
      }
    })
  })

  const lanes = computed(() =>
    bandEntries.value.map((e: Entry<StringSeries>, i) => {
      const segments = segmentsOf(e)
      const tints = bandTintIndex(segments)
      return {
        key: e.series.key,
        label: e.series.label,
        y: lanesTop.value + i * LANE_STEP,
        segments: segments.map((s) => {
          const segmentX = x(s.from)
          const segmentWidth = Math.max(1, x(s.to) - segmentX)
          return {
            ...s,
            x: segmentX,
            width: segmentWidth,
            tint: bandTint(tints.get(s.value) ?? 0),
            labelled: labelFits(segmentWidth, s.value, SEGMENT_CHAR_PX),
            title: t('bandSpan', {
              value: s.value,
              from: text.value.dateTime(s.from),
              to: text.value.dateTime(s.to),
            }),
          }
        }),
      }
    }),
  )

  const ticks = computed(() => timeTicks(props.range, plotW.value, locale.value))

  const nowX = computed(() => (nowShown.value && props.now != null ? x(props.now) : null))

  return {
    width,
    height,
    top,
    axisY,
    ml,
    mr,
    plotW,
    plotH,
    x,
    axes,
    axisFor,
    lines,
    lanes,
    ticks,
    nowX,
  }
}

export type ChartLayout = ReturnType<typeof useChartLayout>

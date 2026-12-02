// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { computed } from 'vue'
import { bandSegments } from '../model/bands'
import type { ChartProps } from '../model/props'
import { chartState } from '../model/labels'
import { gapPolicy } from '../model/gaps'
import type { GapPolicy } from '../model/gaps'
import { clipToRange, createArrayMemo, finiteNumbers, finiteTimes, gapThreshold } from '../model/lines'
import { groupByUnit } from '../model/scales'
import { seriesStyle } from '../model/seriesStyle'
import type { SeriesStyle } from '../model/seriesStyle'
import type { ChartSeries, NumberPoint, NumberSeries, StringPoint, StringSeries } from '../model/types'

export interface Entry<S extends ChartSeries = ChartSeries> {
  series: S
  style: SeriesStyle
  policy: GapPolicy
}

/**
 * The series of a chart cleaned, styled and sorted into what is drawn: lines
 * per unit and bands for text. Work on the points arrays is cached by their
 * identity, so a new series list around the same arrays costs nothing.
 */
export const useChartSeries = (props: ChartProps) => {
  const cleanMemo = createArrayMemo<{
    points: NumberPoint[] | StringPoint[]
    threshold: number
  }>()
  const clipMemo = createArrayMemo<NumberPoint[]>()
  const segmentsMemo = createArrayMemo<ReturnType<typeof bandSegments>>()

  const entries = computed<Entry[]>(() =>
    props.series.map((series, i) => {
      const clean = cleanMemo(series.points, `${series.period}|${series.points.length}`, () => {
        const points = series.kind === 'number' ? finiteNumbers(series.points) : finiteTimes(series.points)
        return { points, threshold: gapThreshold(points, series.period) }
      })
      return {
        series: { ...series, points: clean.points } as ChartSeries,
        style: seriesStyle(series.styleIndex ?? i),
        policy: gapPolicy(props.gaps, clean.threshold),
      }
    }),
  )

  const state = computed(() =>
    chartState({
      series: entries.value.map((e) => e.series),
      range: props.range,
      loading: props.loading ?? false,
      error: props.error,
    }),
  )

  const groups = computed(() => groupByUnit(entries.value.map((e) => e.series).filter((s): s is NumberSeries => s.kind === 'number')))

  const isDrawn = (e: Entry) => e.series.kind === 'string' || groups.value.units.includes(e.series.unit)

  const drawnEntries = computed(() => entries.value.filter(isDrawn))

  const lineEntries = computed(() => drawnEntries.value.filter((e) => e.series.kind === 'number') as Entry<NumberSeries>[])

  const bandEntries = computed(() => drawnEntries.value.filter((e) => e.series.kind === 'string') as Entry<StringSeries>[])

  // What the drawing of a series depends on besides its points
  const drawKey = computed(() => `${props.range.from}|${props.range.to}|${props.gaps}`)

  const clipped = (e: Entry<NumberSeries>) =>
    clipMemo(e.series.points, drawKey.value, () => clipToRange(e.series.points, props.range, e.policy))

  const segmentsOf = (e: Entry<StringSeries>) =>
    segmentsMemo(e.series.points, drawKey.value, () => bandSegments(e.series.points, e.series.period, props.range, e.policy.threshold))

  const inRange = (t: number | undefined): t is number => t != null && t >= props.range.from && t <= props.range.to

  return {
    state,
    groups,
    drawnEntries,
    lineEntries,
    bandEntries,
    drawKey,
    clipped,
    segmentsOf,
    inRange,
  }
}

export type ChartSeriesModel = ReturnType<typeof useChartSeries>

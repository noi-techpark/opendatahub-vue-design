// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { computed, type Ref } from 'vue'
import { segmentAt } from '../model/bands'
import type { LegendEntry } from '../model/entries'
import { formatValue } from '../model/labels'
import type { SeriesNames } from '../model/names'
import type { ChartLayout } from './useChartLayout'
import type { ChartSeriesModel, Entry } from './useChartSeries'
import type { ChartText, Translate } from '../model/text'
import { useChartCursor } from './useChartCursor'
import type { StringSeries } from '../model/types'

// The slider names every value only up to this many series
export const VALUE_TEXT_MAX_SERIES = 3

/**
 * What the cursor reads: the legend, the value of each series at the cursor,
 * the marks it puts on the lines and the sentences that say it to a screen
 * reader.
 */
export const useChartReadout = (series: ChartSeriesModel, layout: ChartLayout, text: Ref<ChartText>, names: Ref<SeriesNames>) => {
  const t: Translate = (key, named) => text.value.t(key, named)
  const locale = computed(() => text.value.locale)
  const cursor = useChartCursor()
  const { drawnEntries, lineEntries, segmentsOf, inRange } = series

  const cursorX = computed(() => (inRange(cursor.value) ? layout.x(cursor.value) : null))

  const cursorTime = computed(() => (inRange(cursor.value) ? text.value.dateTime(cursor.value) : undefined))

  const cursorMarks = computed(() => {
    const at = cursor.value
    if (!inRange(at)) return []
    return lineEntries.value.flatMap((e) => {
      const reading = e.policy.read(e.series.points, at)
      const axis = layout.axisFor(e.series.unit)
      return reading == null || axis == null
        ? []
        : [
            {
              key: e.series.key,
              style: e.style,
              x: layout.x(reading.held ? at : reading.point.t),
              y: axis.y(reading.point.value),
            },
          ]
    })
  })

  const legendEntries = computed<LegendEntry[]>(() =>
    drawnEntries.value.map((e) => ({
      key: e.series.key,
      kind: e.series.kind,
      style: e.style,
      text: names.value.texts.get(e.series.key)!,
    })),
  )

  const readingOf = (e: Entry, at: number): string => {
    if (e.series.kind === 'number') {
      const reading = e.policy.read(e.series.points, at)
      if (reading == null) return '–'
      const value = formatValue(reading.point.value, e.series.unit, locale.value)
      return reading.held ? t('heldValue', { value, time: text.value.since(reading.point.t, at) }) : value
    }
    return segmentAt(segmentsOf(e as Entry<StringSeries>), at)?.value ?? '–'
  }

  const readings = computed<Record<string, string>>(() => {
    const at = cursor.value
    if (!inRange(at)) return {}
    return Object.fromEntries(drawnEntries.value.map((e) => [e.series.key, readingOf(e, at)]))
  })

  const fullReading = (time: string) =>
    t('cursorValue', {
      time,
      readings: legendEntries.value
        .map((e) =>
          t('reading', {
            name: e.text.name,
            value: readings.value[e.key] ?? '–',
          }),
        )
        .join(t('separator')),
    })

  // Read on every step, so short: the time, and the values only for a few
  // series. The live region carries the full reading
  const valueText = computed(() => {
    if (cursorTime.value == null) return t('hint')
    return legendEntries.value.length > VALUE_TEXT_MAX_SERIES ? cursorTime.value : fullReading(cursorTime.value)
  })

  return {
    cursor,
    cursorX,
    cursorTime,
    cursorMarks,
    legendEntries,
    readings,
    fullReading,
    valueText,
  }
}

export type ChartReadout = ReturnType<typeof useChartReadout>

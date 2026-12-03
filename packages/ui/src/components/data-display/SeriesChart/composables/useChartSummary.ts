// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { computed, type Ref } from 'vue'
import type { ChartProps } from '../model/props'
import type { SummaryRow } from '../model/entries'
import { formatNumber, formatValue, summarize } from '../model/labels'
import type { SeriesNames } from '../model/names'
import { countInRange } from '../model/lines'
import type { ChartLayout } from './useChartLayout'
import type { ChartSeriesModel } from './useChartSeries'
import type { ChartText, Translate } from '../model/text'

/** The words around the plot: counts, hidden units and the table of figures. */
export const useChartSummary = (
  props: ChartProps,
  series: ChartSeriesModel,
  layout: ChartLayout,
  text: Ref<ChartText>,
  names: Ref<SeriesNames>,
) => {
  const t: Translate = (key, named) => text.value.t(key, named)
  const locale = computed(() => text.value.locale)
  const { drawnEntries, groups } = series

  const hiddenNames = computed(() => groups.value.hidden.map((s) => names.value.texts.get(s.key)!.name).join(t('separator')))

  const countText = computed(() => {
    const count = drawnEntries.value.reduce((sum, e) => sum + countInRange(e.series.points, props.range), 0)
    return text.value.count(
      count,
      layout.lines.value.some((l) => l.decimated),
    )
  })

  const summaryCaption = computed(() =>
    t('tableCaption', {
      from: text.value.dateTime(props.range.from),
      to: text.value.dateTime(props.range.to),
    }),
  )

  const summaryRows = computed<SummaryRow[]>(() =>
    drawnEntries.value.map((e) => {
      const summary = summarize(e.series, props.range)
      const label = names.value.texts.get(e.series.key)!.name
      if (summary == null) {
        return {
          key: e.series.key,
          label,
          count: '0',
          range: '–',
          latest: '–',
        }
      }
      const unit = e.series.kind === 'number' ? e.series.unit : ''
      const show = (v: number | string) => (typeof v === 'number' ? formatValue(v, unit, locale.value) : v)
      return {
        key: e.series.key,
        label,
        count: formatNumber(summary.count, locale.value, 0),
        range:
          summary.kind === 'number'
            ? t('tableBetween', {
                min: show(summary.min),
                max: show(summary.max),
              })
            : summary.values.join(', '),
        latest: t('tableLatestAt', {
          value: show(summary.latest.value),
          time: text.value.dateTime(summary.latest.t),
        }),
      }
    }),
  )

  return { hiddenNames, countText, summaryCaption, summaryRows }
}

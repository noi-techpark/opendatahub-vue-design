// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { countInRange, lowerBound } from './lines'
import { decimalsOf } from './scales'
import type { Translate } from './text'
import type { ChartRange, ChartSeries, NumberPoint, StringPoint } from './types'

export const formatNumber = (value: number, locale: string | undefined, maximumFractionDigits = 2): string =>
  new Intl.NumberFormat(locale, { maximumFractionDigits }).format(value)

export const formatValue = (value: number, unit: string, locale: string | undefined): string => {
  const text = formatNumber(value, locale)
  return unit ? `${text} ${unit}` : text
}

// As many decimals as the tick step has, so 0.5 steps read 0.5, 1, 1.5
export const formatTick = (value: number, step: number, locale: string | undefined): string => formatNumber(value, locale, decimalsOf(step))

export interface LegendText {
  // The label, marked when a forecast
  label: string
  detail?: string
  // Axis name of the unit; undefined for a text series
  unit?: string
  // Label and detail, as the hidden table and the readings name the series
  name: string
  // Everything, for the tooltip of a truncated entry
  title: string
}

export const unitName = (unit: string, t: Translate): string => unit || t('unitless')

export const legendText = (series: ChartSeries, t: Translate): LegendText => {
  const label = series.forecast ? t('legendForecast', { label: series.label }) : series.label
  const name = series.detail ? t('legendDetail', { label, detail: series.detail }) : label
  const unit = series.kind === 'number' ? unitName(series.unit, t) : undefined
  return {
    label,
    detail: series.detail,
    unit,
    name,
    title: unit ? t('legendUnit', { name, unit }) : name,
  }
}

export type ChartState = 'error' | 'no-series' | 'loading' | 'empty' | 'ready'

// An error wins; while loading, values of the previous range stay drawn
export const chartState = (options: {
  series: readonly ChartSeries[]
  range: ChartRange
  loading: boolean
  error?: string
}): ChartState => {
  if (options.error) return 'error'
  if (options.series.length === 0) return 'no-series'
  const hasValues = options.series.some((s) => countInRange(s.points, options.range) > 0)
  if (hasValues) return 'ready'
  return options.loading ? 'loading' : 'empty'
}

export interface NumberSummary {
  kind: 'number'
  count: number
  min: number
  max: number
  latest: NumberPoint
}

export interface StringSummary {
  kind: 'string'
  count: number
  // Distinct values, by name
  values: string[]
  latest: StringPoint
}

export type SeriesSummary = NumberSummary | StringSummary

export const summarizeNumbers = (points: readonly NumberPoint[], range: ChartRange): NumberSummary | undefined => {
  const start = lowerBound(points, range.from)
  const end = lowerBound(points, range.to + 1)
  if (end <= start) return undefined
  let min = Infinity
  let max = -Infinity
  const inside = points.slice(start, end)
  for (const point of inside) {
    min = Math.min(min, point.value)
    max = Math.max(max, point.value)
  }
  return {
    kind: 'number',
    count: end - start,
    min,
    max,
    latest: inside[inside.length - 1]!,
  }
}

const summarizeStrings = (points: readonly StringPoint[], range: ChartRange): StringSummary | undefined => {
  const start = lowerBound(points, range.from)
  const end = lowerBound(points, range.to + 1)
  if (end <= start) return undefined
  const values = new Set<string>()
  const inside = points.slice(start, end)
  for (const point of inside) values.add(point.value)
  return {
    kind: 'string',
    count: end - start,
    values: [...values].sort(),
    latest: inside[inside.length - 1]!,
  }
}

// What the hidden table says of a series within the range; undefined when it
// has no value there
export const summarize = (series: ChartSeries, range: ChartRange): SeriesSummary | undefined =>
  series.kind === 'number' ? summarizeNumbers(series.points, range) : summarizeStrings(series.points, range)

// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { LegendText } from './labels'
import { unitText } from './labels'
import { createChartText } from './text'
import type { SeriesChartLabels, Translate } from './text'
import type { ChartSeries } from './types'

type Part = 'label' | 'detail' | 'code' | 'provider'

type Parts = Partial<Record<Part, string>>

/** The parts of a series' name that every series of a chart has with the same text, for a title the page writes once. */
export interface SharedNames {
  /** The data type; a forecast series reads with its `legendForecast` wording. */
  label?: string
  detail?: string
  code?: string
  provider?: string
}

export interface SeriesNames {
  shared: SharedNames
  /** The legend text of each series by key. */
  texts: Map<string, LegendText>
}

const SHOWN_FIRST: readonly Part[] = ['label', 'detail']
const TIE_BREAKERS: readonly Part[] = ['code', 'provider']

const partsOf = (series: ChartSeries, t: Translate): Parts => ({
  label: series.forecast ? t('legendForecast', { label: series.label }) : series.label,
  detail: series.detail || undefined,
  code: series.code || undefined,
  provider: series.provider || undefined,
})

// Nothing is shared with nobody, so one series shares nothing
const sharedOf = (parts: readonly Parts[]): SharedNames => {
  if (parts.length < 2) return {}
  const shared: SharedNames = {}
  for (const part of [...SHOWN_FIRST, ...TIE_BREAKERS]) {
    const first = parts[0]![part]
    if (first != null && parts.every((p) => p[part] === first)) shared[part] = first
  }
  return shared
}

const present = (parts: Parts, order: readonly Part[]): string[] => order.flatMap((part) => (parts[part] == null ? [] : [parts[part]]))

const allDistinct = (rendered: readonly string[][]): boolean => new Set(rendered.map((r) => r.join('\u0000'))).size === rendered.length

/**
 * What each legend entry says. An entry keeps its label and detail, or with
 * `distinct` only those parts the series do not all share; when two entries
 * would then read the same, `code` and then `provider` are added to every
 * entry, so no two read alike. The name used by readings and the table keeps
 * label and detail whole and takes the same additions.
 */
export const seriesNames = (series: readonly ChartSeries[], t: Translate, options: { distinct: boolean }): SeriesNames => {
  const parts = series.map((s) => partsOf(s, t))
  const shared = sharedOf(parts)
  const order = options.distinct ? SHOWN_FIRST.filter((part) => shared[part] == null) : [...SHOWN_FIRST]
  const added: Part[] = []
  let rendered = parts.map((p) => present(p, order))
  for (const part of TIE_BREAKERS) {
    if (allDistinct(rendered)) break
    if (shared[part] != null || parts.every((p) => p[part] == null)) continue
    added.push(part)
    order.push(part)
    rendered = parts.map((p) => present(p, order))
  }
  // An entry left empty (a series with no code or provider among others that have one, or series that read alike in
  // every part) is shown whole, with what was added to the others
  const whole = [...SHOWN_FIRST, ...added]
  rendered = rendered.map((r, i) => (r.length === 0 ? present(parts[i]!, whole) : r))

  const join = (texts: readonly string[]) => texts.reduce((label, detail) => t('legendDetail', { label, detail }))
  const texts = new Map<string, LegendText>()
  series.forEach((s, i) => {
    const [label = '', ...rest] = rendered[i]!
    const unit = unitText(s)
    const name = join(present(parts[i]!, [...SHOWN_FIRST, ...added]))
    const title = join(present(parts[i]!, [...SHOWN_FIRST, ...TIE_BREAKERS]))
    texts.set(s.key, {
      label,
      detail: rest.length > 0 ? join(rest) : undefined,
      unit,
      name,
      title: unit ? t('legendUnit', { name: title, unit }) : title,
    })
  })
  return { shared, texts }
}

/**
 * The parts of the name (`label`, `detail`, `code`, `provider`) that every one
 * of `series` has with the same text, each present only then, for a page that
 * writes them once, as a title; none for fewer than two series. A forecast's
 * `label` is worded as the chart words it, so pass the same `labels`.
 * `distinctLegend` leaves the shared `label` and `detail` out of the legend;
 * `code` and `provider` are only ever shown to tell entries apart.
 */
export const sharedNames = (series: readonly ChartSeries[], labels: Partial<SeriesChartLabels> = {}): SharedNames => {
  const { t } = createChartText({ labels, locale: undefined })
  return sharedOf(series.map((s) => partsOf(s, t)))
}

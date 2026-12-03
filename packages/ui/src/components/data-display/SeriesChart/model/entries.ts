// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { LegendText, LegendValues } from './labels'
import type { SeriesStyle } from './seriesStyle'

export interface LegendEntry {
  key: string
  kind: 'number' | 'string'
  style: SeriesStyle
  text: LegendText
  // The figures the legend shows beside the name, when it is asked to
  values?: LegendValues
}

// A row of the hidden table, every cell formatted
export interface SummaryRow {
  key: string
  label: string
  count: string
  range: string
  latest: string
}

// From this width of the chart, in pixels, a legend entry adds the range of values to the latest one
export const LEGEND_WIDE_FROM = 640

// Once wide, a legend stays wide until the chart is this much narrower, so the scrollbar a taller legend brings
// (which narrows the chart) cannot flip it back and forth
export const LEGEND_WIDE_HYSTERESIS = 24

export const legendIsWide = (width: number, wasWide: boolean): boolean =>
  width >= (wasWide ? LEGEND_WIDE_FROM - LEGEND_WIDE_HYSTERESIS : LEGEND_WIDE_FROM)

// From this many entries a legend scrolls and offers a search
export const LEGEND_LONG_FROM = 9

// Series a tooltip reads at most; it says how many more there are
export const READ_AT_MOST = 8

/**
 * The series a reading names when there are too many for one: those whose
 * marks at the cursor lie nearest the pointer's height, else the first ones.
 * Series without a mark, a text band or a line without a value there, come
 * last.
 */
export const nearestEntries = (
  entries: readonly LegendEntry[],
  marks: readonly { key: string; y: number }[],
  pointerY: number | undefined,
  max = READ_AT_MOST,
): LegendEntry[] => {
  if (entries.length <= max) return [...entries]
  if (pointerY == null) return entries.slice(0, max)
  const distance = new Map(marks.map((mark) => [mark.key, Math.abs(mark.y - pointerY)]))
  const far = Number.MAX_VALUE
  return [...entries].sort((a, b) => (distance.get(a.key) ?? far) - (distance.get(b.key) ?? far)).slice(0, max)
}

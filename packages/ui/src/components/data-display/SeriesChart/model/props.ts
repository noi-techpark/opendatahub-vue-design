// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { ChartGaps, ChartRange, ChartSeries } from './types'

/** What a chart is given; the composables of the chart read it. */
export interface ChartProps {
  series: readonly ChartSeries[]
  range: ChartRange
  now?: number
  loading?: boolean
  error?: string
  valueRow?: boolean
  gaps: ChartGaps
  dots?: boolean
  fill?: boolean
}

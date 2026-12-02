// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { gapPolicy } from '../SeriesChart/model/gaps'
import { clipToRange, extent, gapThreshold, lineRuns } from '../SeriesChart/model/lines'
import type { ChartGaps, ChartRange, NumberPoint } from '../SeriesChart/model/types'

export const SPARKLINE_BUCKETS = 60

// Path in a 100 x 24 box: time across, the values between their own minimum
// and maximum with 2 units of room, wider than half the stroke, so a line at
// either is not clipped; a flat series in the middle. The time between two
// values is drawn as the chart's gap policy draws it, without its dots, which
// would crowd a line this small. Points are finite and in time order
export const sparklinePath = (
  points: readonly NumberPoint[],
  range: ChartRange,
  periodSeconds: number,
  gaps: ChartGaps,
): string => {
  const policy = gapPolicy(gaps, gapThreshold(points, periodSeconds))
  const clipped = clipToRange(points, range, policy)
  if (clipped.length === 0) return ''
  const { min, max } = extent(clipped)
  const span = range.to - range.from || 1
  const { runs } = lineRuns(clipped, policy.threshold, SPARKLINE_BUCKETS)
  return policy.path(
    runs,
    (t) => ((t - range.from) / span) * 100,
    (v) => (max === min ? 12 : 22 - ((v - min) / (max - min)) * 20),
    2,
  )
}

// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { numberAt } from './cursor'
import { interpolate, linePath, lowerBound, stepPath } from './lines'
import type { Joining } from './lines'
import type { ChartGaps, NumberPoint } from './types'

/** What the cursor reads of a line: the value it shows, and whether that value is held from an earlier time. */
export interface Reading {
  point: NumberPoint
  held: boolean
}

/** How a chart draws and reads the time between two values. */
export interface GapPolicy extends Joining {
  path: typeof linePath
  read: (points: readonly NumberPoint[], t: number) => Reading | undefined
  // Whether the values are dotted on the line, since it no longer shows by
  // its breaks where the values are
  dots: boolean
}

const nearest = (points: readonly NumberPoint[], t: number, gapThreshold: number): Reading | undefined => {
  const point = numberAt(points, t, gapThreshold)
  return point == null ? undefined : { point, held: false }
}

// Between two values the line is drawn, whatever the pause; past either end
// of the series it stops, so the cursor reads the end only near it
const between = (
  points: readonly NumberPoint[],
  t: number,
  gapThreshold: number,
  pick: (before: NumberPoint, after: NumberPoint) => Reading,
): Reading | undefined => {
  const i = lowerBound(points, t)
  const after = points[i]
  const before = points[i - 1]
  if (after?.t === t) return { point: after, held: false }
  if (before != null && after != null) return pick(before, after)
  return nearest(points, t, gapThreshold)
}

const policies: Record<ChartGaps, (gapThreshold: number) => GapPolicy> = {
  break: (gapThreshold) => ({
    threshold: gapThreshold,
    valueBetween: interpolate,
    path: linePath,
    read: (points, t) => nearest(points, t, gapThreshold),
    dots: false,
  }),
  hold: (gapThreshold) => ({
    threshold: Infinity,
    valueBetween: (a) => a.value,
    path: stepPath,
    read: (points, t) => between(points, t, gapThreshold, (before) => ({ point: before, held: true })),
    dots: true,
  }),
  connect: (gapThreshold) => ({
    threshold: Infinity,
    valueBetween: interpolate,
    path: linePath,
    read: (points, t) =>
      between(points, t, gapThreshold, (before, after) => ({ point: after.t - t < t - before.t ? after : before, held: false })),
    dots: true,
  }),
}

/** The policy of `gaps` for a series whose gap threshold is `gapThreshold`, in milliseconds. */
export const gapPolicy = (gaps: ChartGaps, gapThreshold: number): GapPolicy => policies[gaps](gapThreshold)

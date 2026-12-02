// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { gapPolicy } from './gaps'
import { clipToRange, lineRuns } from './lines'

const MIN = 60_000
// A value on change: 10 at 0 min, 20 at 5, then nothing until 60
const points = [0, 5, 60].map((m, i) => ({ t: m * MIN, value: (i + 1) * 10 }))
const gapThreshold = 10 * MIN
const range = { from: 2 * MIN, to: 70 * MIN }

const drawn = (gaps: 'break' | 'hold' | 'connect') => {
  const policy = gapPolicy(gaps, gapThreshold)
  const { runs } = lineRuns(clipToRange(points, range, policy), policy.threshold, 100)
  return { policy, runs: runs.map((run) => run.map((p) => [p.t / MIN, p.value])) }
}

describe('gapPolicy', () => {
  it('break leaves the line open past the gap threshold and reads only near a value', () => {
    const { policy, runs } = drawn('break')
    expect(runs).toEqual([
      [
        [2, 14],
        [5, 20],
      ],
      [[60, 30]],
    ])
    expect(policy.read(points, 30 * MIN)).toBeUndefined()
    expect(policy.read(points, 6 * MIN)).toEqual({ point: points[1], held: false })
    expect(policy.dots).toBe(false)
  })

  it('hold keeps each value until the next one and reads it as held, with its own time', () => {
    const { policy, runs } = drawn('hold')
    expect(runs).toEqual([
      [
        [2, 10],
        [5, 20],
        [60, 30],
      ],
    ])
    expect(policy.path).not.toBe(gapPolicy('break', gapThreshold).path)
    expect(policy.read(points, 30 * MIN)).toEqual({ point: points[1], held: true })
    expect(policy.read(points, 59 * MIN)).toEqual({ point: points[1], held: true })
    expect(policy.read(points, 60 * MIN)).toEqual({ point: points[2], held: false })
    expect(policy.dots).toBe(true)
  })

  it('connect joins across the pause and reads the nearer value', () => {
    const { policy, runs } = drawn('connect')
    expect(runs).toEqual([
      [
        [2, 14],
        [5, 20],
        [60, 30],
      ],
    ])
    expect(policy.read(points, 30 * MIN)).toEqual({ point: points[1], held: false })
    expect(policy.read(points, 40 * MIN)).toEqual({ point: points[2], held: false })
    expect(policy.dots).toBe(true)
  })

  it('reads past the end of the series only near its last value, whatever the policy', () => {
    for (const gaps of ['break', 'hold', 'connect'] as const) {
      const policy = gapPolicy(gaps, gapThreshold)
      expect(policy.read(points, 64 * MIN)).toEqual({ point: points[2], held: false })
      expect(policy.read(points, 90 * MIN)).toBeUndefined()
    }
  })
})

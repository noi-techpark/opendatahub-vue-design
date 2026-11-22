// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { sampleFormatter, tickFormatter, timeTicks, toTimestamp } from './timeAxis'

const HOUR = 3_600_000
const DAY = 24 * HOUR

describe('timeTicks', () => {
  it('puts hourly ticks on whole hours', () => {
    const min = new Date(2026, 4, 9, 10, 17).getTime()
    const { values, unit } = timeTicks(min, min + 5 * HOUR, 8)
    expect(unit).toBe('hour')
    expect(values.length).toBeGreaterThanOrEqual(2)
    for (const value of values) expect(new Date(value).getMinutes()).toBe(0)
    expect(values.every((v) => v >= min && v <= min + 5 * HOUR)).toBe(true)
  })

  it('puts day ticks on local midnight', () => {
    const min = new Date(2026, 4, 9, 13).getTime()
    const { values, unit } = timeTicks(min, min + 6 * DAY, 8)
    expect(unit).toBe('day')
    for (const value of values) expect(new Date(value).getHours()).toBe(0)
  })

  it('moves to months, then years, as the span grows, and never exceeds the tick budget', () => {
    const min = new Date(2026, 0, 15).getTime()
    expect(timeTicks(min, min + 180 * DAY, 8).unit).toBe('month')
    expect(timeTicks(min, min + 6 * 365 * DAY, 8).unit).toBe('year')
    for (const span of [HOUR, 2 * DAY, 90 * DAY, 800 * DAY]) {
      expect(timeTicks(min, min + span, 5).values.length).toBeLessThanOrEqual(6)
    }
  })

  it('handles an empty span', () => {
    expect(timeTicks(5, 5, 6).values).toEqual([5])
  })
})

describe('formatters', () => {
  it('shows the time for a short span and the date for a longer one', () => {
    const at = new Date(2026, 4, 9, 14, 30).getTime()
    expect(tickFormatter('en', 'hour', 6 * HOUR)(at)).toMatch(/2:30|14:30/)
    expect(tickFormatter('en', 'day', 5 * DAY)(at)).toBe('May 9')
    expect(tickFormatter('en', 'month', 200 * DAY)(at)).toBe('May 2026')
  })

  it('formats samples as dates when none carries a time', () => {
    const midnight = new Date(2026, 4, 9).getTime()
    expect(sampleFormatter('en', [midnight, midnight + DAY])(midnight)).toBe('May 9, 2026')
    expect(sampleFormatter('en', [midnight + HOUR])(midnight + HOUR)).toContain('May 9, 2026')
    expect(sampleFormatter('en', [midnight + HOUR])(midnight + HOUR)).toMatch(/1:00|01:00/)
  })

  it('converts dates, numbers and strings to timestamps', () => {
    const date = new Date(Date.UTC(2026, 4, 9))
    expect(toTimestamp(date)).toBe(date.getTime())
    expect(toTimestamp(date.getTime())).toBe(date.getTime())
    expect(toTimestamp('2026-05-09T00:00:00Z')).toBe(date.getTime())
  })
})

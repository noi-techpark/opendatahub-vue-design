// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

export type TimeUnit = 'minute' | 'hour' | 'day' | 'month' | 'year'

interface Step {
  unit: TimeUnit
  count: number
  approxMs: number
}

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const steps: Step[] = [
  { unit: 'minute', count: 1, approxMs: MINUTE },
  { unit: 'minute', count: 5, approxMs: 5 * MINUTE },
  { unit: 'minute', count: 15, approxMs: 15 * MINUTE },
  { unit: 'minute', count: 30, approxMs: 30 * MINUTE },
  { unit: 'hour', count: 1, approxMs: HOUR },
  { unit: 'hour', count: 3, approxMs: 3 * HOUR },
  { unit: 'hour', count: 6, approxMs: 6 * HOUR },
  { unit: 'hour', count: 12, approxMs: 12 * HOUR },
  { unit: 'day', count: 1, approxMs: DAY },
  { unit: 'day', count: 2, approxMs: 2 * DAY },
  { unit: 'day', count: 7, approxMs: 7 * DAY },
  { unit: 'day', count: 14, approxMs: 14 * DAY },
  { unit: 'month', count: 1, approxMs: 30 * DAY },
  { unit: 'month', count: 3, approxMs: 91 * DAY },
  { unit: 'month', count: 6, approxMs: 182 * DAY },
  { unit: 'year', count: 1, approxMs: 365 * DAY },
  { unit: 'year', count: 2, approxMs: 730 * DAY },
  { unit: 'year', count: 5, approxMs: 1825 * DAY },
  { unit: 'year', count: 10, approxMs: 3650 * DAY },
]

function advance(date: Date, step: Step): void {
  if (step.unit === 'minute') date.setMinutes(date.getMinutes() + step.count)
  else if (step.unit === 'hour') date.setHours(date.getHours() + step.count)
  else if (step.unit === 'day') date.setDate(date.getDate() + step.count)
  else if (step.unit === 'month') date.setMonth(date.getMonth() + step.count)
  else date.setFullYear(date.getFullYear() + step.count)
}

// Ticks sit on wall-clock boundaries (local midnight, first of the month) rather than at the
// scale's raw numeric steps, which would label 13:47 or 16 Mar 02:13 on a linear axis.
function firstTick(min: number, step: Step): Date {
  const date = new Date(min)
  if (step.unit === 'minute') {
    date.setSeconds(0, 0)
    date.setMinutes(Math.floor(date.getMinutes() / step.count) * step.count)
  } else if (step.unit === 'hour') {
    date.setMinutes(0, 0, 0)
    date.setHours(Math.floor(date.getHours() / step.count) * step.count)
  } else if (step.unit === 'day') {
    date.setHours(0, 0, 0, 0)
  } else if (step.unit === 'month') {
    date.setDate(1)
    date.setHours(0, 0, 0, 0)
    date.setMonth(Math.floor(date.getMonth() / step.count) * step.count)
  } else {
    date.setMonth(0, 1)
    date.setHours(0, 0, 0, 0)
    date.setFullYear(Math.floor(date.getFullYear() / step.count) * step.count)
  }
  return date
}

export interface TimeTicks {
  values: number[]
  unit: TimeUnit
}

/** Ticks inside `[min, max]` on calendar boundaries, at most `maxTicks` of them. */
export function timeTicks(min: number, max: number, maxTicks: number): TimeTicks {
  const span = max - min
  const wanted = Math.max(2, maxTicks)
  const step = steps.find((s) => span / s.approxMs <= wanted - 1) ?? steps[steps.length - 1]!
  const values: number[] = []
  if (!(span > 0)) return { values: Number.isFinite(min) ? [min] : [], unit: step.unit }
  const cursor = firstTick(min, step)
  // The guard bounds the loop if a pathological step ever fails to advance.
  for (let guard = 0; cursor.getTime() <= max && guard < 1000; guard++) {
    if (cursor.getTime() >= min) values.push(cursor.getTime())
    advance(cursor, step)
  }
  return { values, unit: step.unit }
}

/** Tick label formatter for the span the axis currently shows. */
export function tickFormatter(locale: string | undefined, unit: TimeUnit, span: number): (value: number) => string {
  let options: Intl.DateTimeFormatOptions
  if (unit === 'minute' || unit === 'hour') {
    options = span <= 1.5 * DAY ? { hour: '2-digit', minute: '2-digit' } : { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }
  } else if (unit === 'day') options = { day: 'numeric', month: 'short' }
  else if (unit === 'month') options = { month: 'short', year: 'numeric' }
  else options = { year: 'numeric' }
  const format = new Intl.DateTimeFormat(locale, options)
  return (value) => format.format(value)
}

/** Tooltip and table date formatter: date only when every sample sits on local midnight. */
export function sampleFormatter(locale: string | undefined, timestamps: number[]): (value: number) => string {
  const dateOnly = timestamps.every((t) => {
    const d = new Date(t)
    return d.getHours() === 0 && d.getMinutes() === 0 && d.getSeconds() === 0 && d.getMilliseconds() === 0
  })
  const format = new Intl.DateTimeFormat(locale, dateOnly ? { dateStyle: 'medium' } : { dateStyle: 'medium', timeStyle: 'short' })
  return (value) => format.format(value)
}

export const toTimestamp = (x: Date | number | string): number => (x instanceof Date ? x.getTime() : typeof x === 'number' ? x : new Date(x).getTime())

// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { ChartRange } from './types'

export interface TimeTick {
  t: number
  label: string
  // A day starts here: the label is the date
  major: boolean
}

const MIN = 60_000
const HOUR = 60 * MIN
const DAY = 24 * HOUR

// Longer ranges step by whole days, counted from the first midnight of the range
const steps = [
  { minutes: 5 },
  { minutes: 10 },
  { minutes: 15 },
  { minutes: 30 },
  { minutes: 60 },
  { minutes: 120 },
  { minutes: 180 },
  { minutes: 360 },
  { minutes: 720 },
  { days: 1 },
  { days: 2 },
  { days: 7 },
  { days: 14 },
  { days: 30 },
]

const MIN_SPACING_PX = 64

const stepMs = (step: (typeof steps)[number]) => (step.minutes ?? 0) * MIN + (step.days ?? 0) * DAY

const startOfDay = (t: number): number => new Date(t).setHours(0, 0, 0, 0)

const nextDay = (t: number): number => {
  const date = new Date(t)
  date.setDate(date.getDate() + 1)
  return date.getTime()
}

const isDayStart = (t: number) => startOfDay(t) === t

interface TickFormat {
  day: (t: number) => string
  clock: (t: number) => string
}

const tickFormat = (locale: string | undefined): TickFormat => {
  const day = new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit' })
  const clock = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
  return { day: (t) => day.format(t), clock: (t) => clock.format(t) }
}

// Instants on a 15 minute grid (or the step, when finer) in absolute time,
// so zones with a half or quarter hour offset get ticks too, kept where the
// local clock is on the step. The walk is in absolute time, so a daylight
// saving change cannot shift the ticks off 00, 06, 12; the first instant of a
// local day is always kept, also where its midnight does not exist
const clockTicks = (range: ChartRange, minutes: number, format: TickFormat): TimeTick[] => {
  const walk = Math.min(minutes, 15) * MIN
  const ticks: TimeTick[] = []
  for (let t = Math.ceil(range.from / walk) * walk; t <= range.to; t += walk) {
    const date = new Date(t)
    const clock = date.getHours() * 60 + date.getMinutes()
    const major = isDayStart(t)
    if (!major && clock % minutes !== 0) continue
    const label = major ? format.day(t) : format.clock(t)
    // The hour repeated when the clocks go back
    if (ticks[ticks.length - 1]?.label === label) continue
    ticks.push({ t, label, major })
  }
  return ticks
}

const dayTicks = (range: ChartRange, days: number, format: TickFormat): TimeTick[] => {
  const ticks: TimeTick[] = []
  let day = startOfDay(range.from)
  if (day < range.from) day = nextDay(day)
  for (let i = 0; day <= range.to; i++, day = nextDay(day)) {
    if (i % days === 0) ticks.push({ t: day, label: format.day(day), major: true })
  }
  return ticks
}

// Ticks on the local clock, in the browser's time zone, at least 64px apart,
// labelled for the locale
export const timeTicks = (range: ChartRange, widthPx: number, locale?: string): TimeTick[] => {
  const span = range.to - range.from
  if (!(span > 0) || !(widthPx > 0)) return []
  const maxTicks = Math.max(2, Math.floor(widthPx / MIN_SPACING_PX))
  const step = steps.find((s) => span / stepMs(s) <= maxTicks) ?? steps[steps.length - 1]!
  const format = tickFormat(locale)
  return step.days != null ? dayTicks(range, step.days, format) : clockTicks(range, step.minutes, format)
}

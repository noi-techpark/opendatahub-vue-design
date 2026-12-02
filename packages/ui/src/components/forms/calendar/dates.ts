// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// The pickers show and edit local time: a calendar day is the day of the browser's time zone, and
// the values they emit are `Date`s built from local parts, so a day keeps its date across zones
// while its instant follows the browser.

import { CalendarDate } from '@internationalized/date'
import type { DateValue } from 'reka-ui'

export const DAY_MS = 86_400_000

export const dayOf = (date: Date): CalendarDate => new CalendarDate(date.getFullYear(), date.getMonth() + 1, date.getDate())

/** `HH:mm` of a local time. */
export const clockOf = (date: Date): string =>
  `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`

export function parseClock(text: string | undefined): { hour: number; minute: number } | undefined {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(text ?? '')
  return match ? { hour: Number(match[1]), minute: Number(match[2]) } : undefined
}

export function atClock(day: DateValue, clock: string): Date {
  const { hour, minute } = parseClock(clock) ?? { hour: 0, minute: 0 }
  return new Date(day.year, day.month - 1, day.day, hour, minute)
}

export const startOfDay = (day: DateValue): Date => new Date(day.year, day.month - 1, day.day)

export const endOfDay = (day: DateValue): Date => new Date(day.year, day.month - 1, day.day, 23, 59, 59, 999)

export const resolvedLocale = (locale: string | undefined): string =>
  locale ?? (typeof navigator !== 'undefined' ? navigator.language : 'en')

const dateParts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }
const timeParts: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }

export function formatter(locale: string, withTime: boolean): Intl.DateTimeFormat {
  return new Intl.DateTimeFormat(locale, withTime ? { ...dateParts, ...timeParts } : dateParts)
}

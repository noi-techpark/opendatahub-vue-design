// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { NumberPoint } from './decimate'

export type { NumberPoint }

/** The window of time a chart shows, both ends in milliseconds since the epoch. */
export interface ChartRange {
  /** Start of the window, inclusive. */
  from: number
  /** End of the window, inclusive. */
  to: number
}

/**
 * How a chart draws the time between two values of a series.
 * - `break` joins values with straight segments and leaves the line open where two values are further apart than the
 *   gap threshold of the series: a pause is missing data.
 * - `hold` keeps each value until the next one, a step line without breaks: a pause is an unchanged value, as with a
 *   sensor that reports on change.
 * - `connect` joins every two values with a straight segment, however far apart.
 */
export type ChartGaps = 'break' | 'hold' | 'connect'

/** A text value at a moment, for a series of states. */
export interface StringPoint {
  /** Milliseconds since the epoch. */
  t: number
  value: string
}

interface SeriesBase {
  /** Identifies the series in the legend, the readings and the table; unique within a chart. */
  key: string
  /** Short label in the legend, for example the data type. A user-facing string: pass a translation. */
  label: string
  /** Second part of the legend entry, for example the station name. */
  detail?: string
  /** Identifier of what the series measures, for example a station code. Added to the legend entry when two entries would otherwise read the same. */
  code?: string
  /** Who supplies the series. Added to the legend entry after `code` when two entries would still read the same. */
  provider?: string
  /** Marks the legend entry as a forecast. */
  forecast?: boolean
  /** Seconds between two values. With `gaps: 'break'`, a gap longer than twice this, or than three times the median step, breaks the line. */
  period: number
  /** Position of the series in the whole page, so it keeps its colour and marker across charts; its position in this chart when unset. */
  styleIndex?: number
}

/**
 * A series of numbers, drawn as a line against the axis of its unit. Points are in time order. Replace the
 * array to change them: the chart caches its work per array and its length, so an edit inside it goes unseen.
 */
export interface NumberSeries extends SeriesBase {
  kind: 'number'
  /** Unit of the values and name of their axis. An empty unit is a valid unit of its own. */
  unit: string
  points: readonly NumberPoint[]
}

/** A series of text states, drawn as a lane of coloured spans below the plot. Points are in time order. */
export interface StringSeries extends SeriesBase {
  kind: 'string'
  points: readonly StringPoint[]
}

export type ChartSeries = NumberSeries | StringSeries

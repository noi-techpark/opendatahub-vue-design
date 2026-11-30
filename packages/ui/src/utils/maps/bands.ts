// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Geometry of the banded pin (MAP-209), the pin of a cluster that holds several layers: today's
// 69 x 76 pin with its coloured head cut into one band per layer. The width never changes; the pin
// grows only in height, by a straight section at the head's widest line, so the tip stays on the
// coordinate and a taller pin grows upward.
import { pinHeight, pinWidth } from './pinImage'
import { glyphName } from './symbols'

/** Where the head begins and ends, and where the count patch starts, in pin units. */
export const headTop = 6
export const patchTop = 39.5
/** The widest line of the head: the straight section is inserted here. */
export const splitY = 30.5
export const discCenterY = 30.7162
export const discCenterX = 34.7162
export const discRadius = 24.7162

export const defaultBandHeight = 13
export const defaultMaxBands = 4
export const defaultRadiusMargin = 1.3

/** Bands drawn for a cluster of `layers` layers: one each up to `maxBands`, then one more for "+N". */
export const bandsFor = (layers: number, maxBands = defaultMaxBands) => (layers > maxBands ? maxBands + 1 : layers)

export interface BandGeometry {
  /** Height added to today's pin. */
  extra: number
  height: number
  /** Height of one band. */
  band: number
  /** Font size of the band text in px. */
  font: number
}

/** Every band has at least `bandHeight`; the pin grows only as far as today's head cannot hold them. */
export function bandGeometry(bands: number, bandHeight = defaultBandHeight): BandGeometry {
  const cap = patchTop - headTop
  const extra = Math.max(0, bands * bandHeight - cap)
  const band = (cap + extra) / bands
  return { extra, height: pinHeight + extra, band, font: Math.min(11, Math.round(band * 0.8)) }
}

export interface BandOptions {
  maxBands?: number
  bandHeight?: number
  radiusMargin?: number
}

/** Height of the tallest pin that `layers` layers on can produce. */
export function tallestPin(layers: number, { maxBands = defaultMaxBands, bandHeight = defaultBandHeight }: BandOptions = {}) {
  return layers < 2 ? pinHeight : bandGeometry(bandsFor(layers, maxBands), bandHeight).height
}

/**
 * The cluster radius that keeps the tallest pin from overlapping another: its diagonal times a
 * margin, because a cluster sits at the mean of its points and two can end up closer than the
 * radius. One layer is today's pin and today's radius, 103.
 */
export function bandedRadius(layers: number, options: BandOptions = {}) {
  if (layers < 2) return Math.round(Math.hypot(pinWidth, pinHeight))
  return Math.round(Math.hypot(pinWidth, tallestPin(layers, options)) * (options.radiusMargin ?? defaultRadiusMargin))
}

/** `1234`, `12k`, `1.4M`: full up to 9,999. */
export function abbreviate(n: number): string {
  if (n >= 999_500) return `${Number((n / 1_000_000).toFixed(1))}M`
  if (n >= 10_000) return `${Math.round(n / 1000)}k`
  return String(n)
}

export interface BandEntry {
  letter: string
  color: string
  count: number
  layerId?: string
}

export interface BandRow {
  /** The grey "+N" band when set. */
  more?: number
  entry?: BandEntry
}

/** Rows from top to bottom: the "+N" band, then the smallest count up to the largest. Ties keep the layers' order. */
export function bandRows(entries: readonly BandEntry[], maxBands = defaultMaxBands): BandRow[] {
  const present = entries.filter((entry) => entry.count > 0)
  const sorted = present.map((entry, index) => ({ entry, index })).sort((a, b) => a.entry.count - b.entry.count || a.index - b.index).map(({ entry }) => entry)
  const shown = sorted.slice(-maxBands)
  const hidden = sorted.length - shown.length
  return [...(hidden ? [{ more: hidden }] : []), ...shown.map((entry) => ({ entry }))]
}

/** Text of a band: the layer's letter and its count. */
export const bandText = (row: BandRow) => (row.more ? `+${row.more}` : `${row.entry!.letter} ${abbreviate(row.entry!.count)}`)

/** The screen-reader name of a cluster: every layer's share, not only the bands. */
export const bandsLabel = (entries: readonly BandEntry[], names: (entry: BandEntry) => string = (entry) => glyphName(entry.letter)) =>
  entries
    .filter((entry) => entry.count > 0)
    .sort((a, b) => b.count - a.count)
    .map((entry) => `${names(entry)} ${entry.count}`)
    .join(', ')

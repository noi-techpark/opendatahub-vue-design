// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

export const markerShapes = ['circle', 'square', 'triangle', 'diamond', 'triangle-down'] as const

export type MarkerShape = (typeof markerShapes)[number]

// The design system's chart tokens in the order a chart uses them, chosen
// greedily so each next colour is the furthest from those before it under
// normal, deutan, protan and tritan vision: blue and orange lead. chart-3 and
// chart-5 (blue, violet) are nearly the same to a deuteranope and chart-4 and
// chart-8 (orange, mustard) to a protanope, so they come last and differ by
// marker
export const chartTokenOrder = [3, 4, 1, 6, 2, 7, 8, 5] as const

// Class names are spelled out so Tailwind finds them in the source
const strokes: Record<number, string> = {
  1: 'stroke-chart-1',
  2: 'stroke-chart-2',
  3: 'stroke-chart-3',
  4: 'stroke-chart-4',
  5: 'stroke-chart-5',
  6: 'stroke-chart-6',
  7: 'stroke-chart-7',
  8: 'stroke-chart-8',
}
const fills: Record<number, string> = {
  1: 'fill-chart-1',
  2: 'fill-chart-2',
  3: 'fill-chart-3',
  4: 'fill-chart-4',
  5: 'fill-chart-5',
  6: 'fill-chart-6',
  7: 'fill-chart-7',
  8: 'fill-chart-8',
}

// One marker per style, so that two styles of the same colour, or of colours
// a colour-blind reader can confuse, never share a shape
const markers: MarkerShape[] = [
  'circle',
  'square',
  'triangle',
  'diamond',
  'triangle-down',
  'circle',
  'triangle',
  'triangle',
  'triangle-down',
  'diamond',
  'square',
  'triangle',
  'circle',
  'triangle-down',
  'circle',
  'square',
]

export const STYLE_COUNT = markers.length

export const DASH = '6 3'

// Past the 16 styles a chart of many series goes on with the same colours
// and markers drawn in other dashes, so styles repeat only after 32
const LATER_DASHES = ['2 3', '8 3 2 3'] as const

// Styles a chart gives before one repeats
export const DISTINCT_STYLES = chartTokenOrder.length * (2 + LATER_DASHES.length)

export interface SeriesStyle {
  // chart-N
  token: number
  stroke: string
  fill: string
  // Every round of the palette after the first is dashed, each its own way
  dash?: string
  marker: MarkerShape
}

// The dash of a style: none, then the dash of the second round, then the
// later dashes round by round
const dashOf = (index: number): string | undefined => {
  const round = Math.floor(index / chartTokenOrder.length)
  if (round === 0) return undefined
  return round === 1 ? DASH : LATER_DASHES[round - 2]
}

export const seriesStyle = (index: number): SeriesStyle => {
  const at = index % (chartTokenOrder.length * (2 + LATER_DASHES.length))
  const i = at % STYLE_COUNT
  const token = chartTokenOrder[i % chartTokenOrder.length]!
  return {
    token,
    stroke: strokes[token]!,
    fill: fills[token]!,
    dash: dashOf(at),
    marker: markers[i]!,
  }
}

export interface BandTint {
  fill: string
  text: string
  // The ink, for the edge that marks where a segment starts
  stroke: string
}

// The --color-band-* tokens of index.css
const bandTints: BandTint[] = [
  {
    fill: 'fill-band-1',
    text: 'fill-band-ink-1',
    stroke: 'stroke-band-ink-1',
  },
  {
    fill: 'fill-band-2',
    text: 'fill-band-ink-2',
    stroke: 'stroke-band-ink-2',
  },
  {
    fill: 'fill-band-3',
    text: 'fill-band-ink-3',
    stroke: 'stroke-band-ink-3',
  },
  {
    fill: 'fill-band-4',
    text: 'fill-band-ink-4',
    stroke: 'stroke-band-ink-4',
  },
  {
    fill: 'fill-band-5',
    text: 'fill-band-ink-5',
    stroke: 'stroke-band-ink-5',
  },
  {
    fill: 'fill-band-6',
    text: 'fill-band-ink-6',
    stroke: 'stroke-band-ink-6',
  },
  {
    fill: 'fill-band-7',
    text: 'fill-band-ink-7',
    stroke: 'stroke-band-ink-7',
  },
  {
    fill: 'fill-band-8',
    text: 'fill-band-ink-8',
    stroke: 'stroke-band-ink-8',
  },
]

export const bandTint = (index: number): BandTint => bandTints[index % bandTints.length]!

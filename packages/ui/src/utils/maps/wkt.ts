// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { GeometryKind, MapGeometry, Position } from './types'

/** Why a WKT text was rejected; the component maps each code to a string the app translates. */
export type WktErrorCode = 'empty' | 'syntax' | 'unsupported' | 'range' | 'tooFewPositions' | 'openRing'

export type WktResult = { geometry: MapGeometry; error?: undefined } | { geometry?: undefined; error: WktErrorCode }

const NUMBER = String.raw`[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?`
const POSITION = new RegExp(String.raw`^(${NUMBER})\s+(${NUMBER})$`)
const KINDS: Record<string, GeometryKind> = { POINT: 'Point', LINESTRING: 'LineString', POLYGON: 'Polygon' }
const UNSUPPORTED = /^(MULTI(POINT|LINESTRING|POLYGON)|GEOMETRYCOLLECTION|CIRCULARSTRING|COMPOUNDCURVE|CURVEPOLYGON|TRIANGLE|TIN|POLYHEDRALSURFACE)$/

function positionOf(text: string): Position | 'syntax' | 'range' {
  const match = POSITION.exec(text.trim())
  if (!match) return 'syntax'
  const lng = Number(match[1])
  const lat = Number(match[2])
  return Math.abs(lng) <= 180 && Math.abs(lat) <= 90 ? [lng, lat] : 'range'
}

function positionsOf(text: string): Position[] | 'syntax' | 'range' {
  const out: Position[] = []
  for (const part of text.split(',')) {
    const position = positionOf(part)
    if (typeof position === 'string') return position
    out.push(position)
  }
  return out
}

/** The text of each top-level parenthesised group: `(a), (b)` gives `a` and `b`; undefined when parentheses do not balance. */
function groupsOf(text: string): string[] | undefined {
  const groups: string[] = []
  let depth = 0
  let start = 0
  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (char === '(') {
      if (depth === 0) start = i + 1
      depth++
    } else if (char === ')') {
      depth--
      if (depth < 0) return undefined
      if (depth === 0) groups.push(text.slice(start, i))
    } else if (depth === 0 && char !== ',' && !/\s/.test(char!)) return undefined
  }
  return depth === 0 ? groups : undefined
}

/** Reads a WKT Point, LineString or Polygon in two dimensions; anything else is reported, never guessed at. */
export function parseWkt(text: string): WktResult {
  const source = text.trim()
  if (!source) return { error: 'empty' }
  const head = /^([A-Za-z]+)\s*(.*)$/s.exec(source)
  if (!head) return { error: 'syntax' }
  const name = head[1]!.toUpperCase()
  const rest = head[2]!.trim()
  if (UNSUPPORTED.test(name)) return { error: 'unsupported' }
  const kind = KINDS[name]
  if (!kind) return { error: 'syntax' }
  if (/^EMPTY$/i.test(rest)) return { error: 'empty' }
  const body = groupsOf(rest)
  if (!body || body.length !== 1) return { error: 'syntax' }

  if (kind === 'Point') {
    const position = positionOf(body[0]!)
    return typeof position === 'string' ? { error: position } : { geometry: { type: 'Point', coordinates: position } }
  }
  if (kind === 'LineString') {
    const positions = positionsOf(body[0]!)
    if (typeof positions === 'string') return { error: positions }
    return positions.length < 2 ? { error: 'tooFewPositions' } : { geometry: { type: 'LineString', coordinates: positions } }
  }
  const ringTexts = groupsOf(body[0]!)
  if (!ringTexts?.length) return { error: 'syntax' }
  const rings: Position[][] = []
  for (const ringText of ringTexts) {
    const ring = positionsOf(ringText)
    if (typeof ring === 'string') return { error: ring }
    if (ring.length < 4) return { error: 'tooFewPositions' }
    const [first, last] = [ring[0]!, ring[ring.length - 1]!]
    if (first[0] !== last[0] || first[1] !== last[1]) return { error: 'openRing' }
    rings.push(ring)
  }
  return { geometry: { type: 'Polygon', coordinates: rings } }
}

const coordinate = (value: number) => String(Number(value.toFixed(7)))
const list = (positions: Position[]) => positions.map(([lng, lat]) => `${coordinate(lng)} ${coordinate(lat)}`).join(', ')

/** Serialises to WKT with up to seven decimals (about a centimetre) and no trailing zeros. */
export function toWkt(geometry: MapGeometry): string {
  if (geometry.type === 'Point') return `POINT (${list([geometry.coordinates])})`
  if (geometry.type === 'LineString') return `LINESTRING (${list(geometry.coordinates)})`
  return `POLYGON (${geometry.coordinates.map((ring) => `(${list(ring)})`).join(', ')})`
}

// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { GeometryKind, MapGeometry, MultiPolygonGeometry, Position } from './types'

/** Why a WKT text was rejected; the component maps each code to a string the app translates. */
export type WktErrorCode = 'empty' | 'syntax' | 'unsupported' | 'range' | 'tooFewPositions' | 'openRing'

/** What `parseWkt` reads: the geometries the map draws and edits, and the multi-polygon of an area filter. */
export type WktGeometry = MapGeometry | MultiPolygonGeometry

export type WktResult = { geometry: WktGeometry; error?: undefined } | { geometry?: undefined; error: WktErrorCode }

const NUMBER = String.raw`[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?`
const POSITION = new RegExp(String.raw`^(${NUMBER})\s+(${NUMBER})$`)
const KINDS: Record<string, GeometryKind | 'MultiPolygon'> = { POINT: 'Point', LINESTRING: 'LineString', POLYGON: 'Polygon', MULTIPOLYGON: 'MultiPolygon' }
const UNSUPPORTED = /^(MULTI(POINT|LINESTRING)|GEOMETRYCOLLECTION|CIRCULARSTRING|COMPOUNDCURVE|CURVEPOLYGON|TRIANGLE|TIN|POLYHEDRALSURFACE)$/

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

/** Reads a WKT Point, LineString, Polygon or MultiPolygon in two dimensions; anything else is reported, never guessed at. */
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
  if (kind === 'Polygon') {
    const rings = ringsFrom(body[0]!)
    return typeof rings === 'string' ? { error: rings } : { geometry: { type: 'Polygon', coordinates: rings } }
  }
  const polygonTexts = groupsOf(body[0]!)
  if (!polygonTexts?.length) return { error: 'syntax' }
  const polygons: Position[][][] = []
  for (const polygonText of polygonTexts) {
    const rings = ringsFrom(polygonText)
    if (typeof rings === 'string') return { error: rings }
    polygons.push(rings)
  }
  return { geometry: { type: 'MultiPolygon', coordinates: polygons } }
}

/** The closed rings of one polygon's text, `(ring), (ring)`. */
function ringsFrom(text: string): Position[][] | WktErrorCode {
  const ringTexts = groupsOf(text)
  if (!ringTexts?.length) return 'syntax'
  const rings: Position[][] = []
  for (const ringText of ringTexts) {
    const ring = positionsOf(ringText)
    if (typeof ring === 'string') return ring
    if (ring.length < 4) return 'tooFewPositions'
    const [first, last] = [ring[0]!, ring[ring.length - 1]!]
    if (first[0] !== last[0] || first[1] !== last[1]) return 'openRing'
    rings.push(ring)
  }
  return rings
}

const coordinate = (value: number, decimals: number) => String(Number(value.toFixed(decimals)))
const list = (positions: Position[], decimals: number) => positions.map(([lng, lat]) => `${coordinate(lng, decimals)} ${coordinate(lat, decimals)}`).join(', ')
const rings = (polygon: Position[][], decimals: number) => `(${polygon.map((ring) => `(${list(ring, decimals)})`).join(', ')})`

/** Serialises to WKT with up to seven decimals (about a centimetre) unless told otherwise, and no trailing zeros. */
export function toWkt(geometry: WktGeometry, decimals = 7): string {
  if (geometry.type === 'Point') return `POINT (${list([geometry.coordinates], decimals)})`
  if (geometry.type === 'LineString') return `LINESTRING (${list(geometry.coordinates, decimals)})`
  if (geometry.type === 'Polygon') return `POLYGON ${rings(geometry.coordinates, decimals)}`
  return `MULTIPOLYGON (${geometry.coordinates.map((polygon) => rings(polygon, decimals)).join(', ')})`
}

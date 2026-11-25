// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// The one shape module of the area filter: reading, checking and simplifying the WKT an Open Data
// Hub search takes as `shape` (catalog ADR 0033). The API never simplifies, so a client sends a
// shape that already holds its limits.
import { bboxOfPositions, flattenPositions } from './geo'
import type { Bbox, MultiPolygonGeometry, PolygonGeometry, Position } from './types'
import { parseWkt, toWkt } from './wkt'
import type { WktErrorCode } from './wkt'

/** The limits of ADR 0033: a longer text, more vertices (every ring position counts, the closing one too) or more polygons is a 400. */
export const shapeLimits = { characters: 5000, vertices: 250, polygons: 10, decimals: 5, tolerance: 0.0005 } as const

export type Shape = PolygonGeometry | MultiPolygonGeometry

export type ShapeErrorCode = WktErrorCode | 'srid' | 'tooManyPolygons' | 'tooManyVertices' | 'tooLong' | 'collapsed'

export type ShapeResult = { shape: Shape; error?: undefined } | { shape?: undefined; error: ShapeErrorCode }

/** Reads the WKT of an area: a POLYGON or MULTIPOLYGON, longitude then latitude, with no `SRID=` prefix. */
export function parseShape(text: string): ShapeResult {
  if (/^\s*SRID\s*=/i.test(text)) return { error: 'srid' }
  const result = parseWkt(text)
  if (result.error) return { error: result.error }
  const { geometry } = result
  return geometry.type === 'Polygon' || geometry.type === 'MultiPolygon' ? { shape: geometry } : { error: 'unsupported' }
}

export const polygonsOf = (shape: Shape): Position[][][] => (shape.type === 'Polygon' ? [shape.coordinates] : shape.coordinates)

/** Positions over all rings of all polygons. */
export const vertexCount = (shape: Shape): number => polygonsOf(shape).reduce((sum, polygon) => sum + polygon.reduce((inner, ring) => inner + ring.length, 0), 0)

/** Corners of the shape: positions without each ring's closing one, which is the number a person counts. */
export const distinctVertices = (shape: Shape): number => polygonsOf(shape).reduce((sum, polygon) => sum + polygon.reduce((inner, ring) => inner + Math.max(0, ring.length - 1), 0), 0)

/** West, south, east, north of the shape. */
export function bboxOf(shape: Shape): Bbox {
  return bboxOfPositions(flattenPositions(shape.coordinates))!
}

/** The rectangle of four edges as a closed ring. */
export function rectangle([west, south, east, north]: Bbox): PolygonGeometry {
  return { type: 'Polygon', coordinates: [[[west, south], [east, south], [east, north], [west, north], [west, south]]] }
}

/** Why a shape cannot be sent as it is, or undefined when it holds every limit. */
export function validateShape(shape: Shape): ShapeErrorCode | undefined {
  if (polygonsOf(shape).length > shapeLimits.polygons) return 'tooManyPolygons'
  if (vertexCount(shape) > shapeLimits.vertices) return 'tooManyVertices'
  if (toWkt(shape, shapeLimits.decimals).length > shapeLimits.characters) return 'tooLong'
  return undefined
}

const round = (position: Position): Position => [Number(position[0].toFixed(shapeLimits.decimals)), Number(position[1].toFixed(shapeLimits.decimals))]

function distanceToSegment([x, y]: Position, [x1, y1]: Position, [x2, y2]: Position): number {
  const dx = x2 - x1
  const dy = y2 - y1
  const length2 = dx * dx + dy * dy
  const t = length2 === 0 ? 0 : Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / length2))
  return Math.hypot(x - (x1 + t * dx), y - (y1 + t * dy))
}

/** Douglas-Peucker over an open run of positions, endpoints kept; iterative so a long ring cannot overflow the stack. */
function douglasPeucker(positions: Position[], tolerance: number): Position[] {
  const keep = new Uint8Array(positions.length)
  keep[0] = keep[positions.length - 1] = 1
  const stack: Array<[number, number]> = [[0, positions.length - 1]]
  while (stack.length) {
    const [from, to] = stack.pop()!
    let far = -1
    let distance = tolerance
    for (let i = from + 1; i < to; i++) {
      const d = distanceToSegment(positions[i]!, positions[from]!, positions[to]!)
      if (d > distance) {
        distance = d
        far = i
      }
    }
    if (far < 0) continue
    keep[far] = 1
    stack.push([from, far], [far, to])
  }
  return positions.filter((_, index) => keep[index])
}

/** A ring by Douglas-Peucker, closed and with at least a triangle, or undefined when it collapses. */
function simplifyRing(ring: Position[], tolerance: number): Position[] | undefined {
  const open = ring.slice(0, -1)
  // The first vertex anchors the run: split at the vertex farthest from it so a closed ring keeps its extent.
  let far = 0
  let best = -1
  for (let i = 1; i < open.length; i++) {
    const d = Math.hypot(open[i]![0] - open[0]![0], open[i]![1] - open[0]![1])
    if (d > best) {
      best = d
      far = i
    }
  }
  if (far === 0) return undefined
  const first = douglasPeucker(open.slice(0, far + 1), tolerance)
  const second = douglasPeucker([...open.slice(far), open[0]!], tolerance)
  const merged = [...first, ...second.slice(1, -1)]
  return merged.length < 3 ? undefined : [...merged, merged[0]!]
}

function simplifyPolygons(polygons: Position[][][], tolerance: number): Position[][][] {
  const out: Position[][][] = []
  for (const polygon of polygons) {
    const rings = polygon.map((ring) => simplifyRing(ring.map(round), tolerance))
    // A collapsed outer ring takes its holes with it; a collapsed hole is dropped.
    if (!rings[0]) continue
    out.push(rings.filter((ring): ring is Position[] => ring !== undefined))
  }
  return out
}

const asShape = (polygons: Position[][][]): Shape => (polygons.length === 1 ? { type: 'Polygon', coordinates: polygons[0]! } : { type: 'MultiPolygon', coordinates: polygons })

export interface SimplifyResult {
  /** The shape to send, or undefined when `error` says it cannot be made to fit. */
  shape?: Shape
  wkt?: string
  /** Whether Douglas-Peucker removed any vertex; rounding alone is not simplifying. */
  simplified: boolean
  /** Vertices before and after, for "simplified from 412". */
  from: number
  to: number
  error?: ShapeErrorCode
}

/**
 * Brings a shape to the limits of ADR 0033: coordinates rounded to 5 decimals and, only when the
 * vertex or character limit does not hold, Douglas-Peucker from 0.0005 degrees, the tolerance doubled until they do. More than ten
 * polygons cannot be simplified away and are refused.
 */
export function simplifyShape(input: Shape): SimplifyResult {
  const from = vertexCount(input)
  if (polygonsOf(input).length > shapeLimits.polygons) return { simplified: false, from, to: from, error: 'tooManyPolygons' }
  // Rounding alone changes nothing the API can see; a shape that holds the limits goes out as it is.
  const rounded = asShape(polygonsOf(input).map((polygon) => polygon.map((ring) => ring.map(round))))
  const roundedWkt = toWkt(rounded, shapeLimits.decimals)
  if (vertexCount(rounded) <= shapeLimits.vertices && roundedWkt.length <= shapeLimits.characters) {
    return { shape: rounded, wkt: roundedWkt, simplified: false, from, to: vertexCount(rounded) }
  }
  let tolerance: number = shapeLimits.tolerance
  while (tolerance <= 90) {
    const polygons = simplifyPolygons(polygonsOf(rounded), tolerance)
    if (!polygons.length) return { simplified: false, from, to: 0, error: 'collapsed' }
    const shape = asShape(polygons)
    const wkt = toWkt(shape, shapeLimits.decimals)
    const to = vertexCount(shape)
    if (to <= shapeLimits.vertices && wkt.length <= shapeLimits.characters) return { shape, wkt, simplified: to < from, from, to }
    tolerance *= 2
  }
  return { simplified: false, from, to: from, error: from > shapeLimits.vertices ? 'tooManyVertices' : 'tooLong' }
}

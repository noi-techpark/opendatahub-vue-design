// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Bbox, MapGeometry, MapShapeGeometry, MultiPolygonGeometry, PolygonGeometry, Position } from './types'

export function bboxOfPositions(positions: Position[]): Bbox | undefined {
  if (!positions.length) return undefined
  let [west, south, east, north] = [Infinity, Infinity, -Infinity, -Infinity]
  for (const [lng, lat] of positions) {
    west = Math.min(west, lng)
    east = Math.max(east, lng)
    south = Math.min(south, lat)
    north = Math.max(north, lat)
  }
  return [west, south, east, north]
}

export function positionsOf(geometry: MapGeometry): Position[] {
  if (geometry.type === 'Point') return [geometry.coordinates]
  if (geometry.type === 'LineString') return geometry.coordinates
  return geometry.coordinates.flat()
}

/** Every position of a geometry of any nesting depth, in order. */
export function flattenPositions(coordinates: unknown): Position[] {
  if (!Array.isArray(coordinates)) return []
  if (typeof coordinates[0] === 'number') return [coordinates as Position]
  return coordinates.flatMap(flattenPositions)
}

export function bboxOfShape(geometry: MapShapeGeometry): Bbox {
  return bboxOfPositions(flattenPositions(geometry.coordinates))!
}

export function centerOfBbox([west, south, east, north]: Bbox): Position {
  return [(west + east) / 2, (south + north) / 2]
}

export function bboxOfGeometry(geometry: MapGeometry): Bbox {
  return bboxOfPositions(positionsOf(geometry))!
}

export function bboxToPolygon([west, south, east, north]: Bbox): PolygonGeometry {
  return {
    type: 'Polygon',
    coordinates: [[[west, south], [east, south], [east, north], [west, north], [west, south]]],
  }
}

/** Ray casting over the outer ring, minus the holes; the border counts as outside, which is irrelevant for map points. */
export function inPolygon([lng, lat]: Position, polygon: PolygonGeometry): boolean {
  const inRing = (ring: Position[]) => {
    let inside = false
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i]!
      const [xj, yj] = ring[j]!
      if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside
    }
    return inside
  }
  const [outer, ...holes] = polygon.coordinates
  return !!outer && inRing(outer) && !holes.some(inRing)
}

export interface Located {
  lng: number
  lat: number
}

/** Whether a position lies in a polygon or in any polygon of a multi-polygon. */
export function inShape(position: Position, shape: PolygonGeometry | MultiPolygonGeometry): boolean {
  if (shape.type === 'Polygon') return inPolygon(position, shape)
  return shape.coordinates.some((coordinates) => inPolygon(position, { type: 'Polygon', coordinates }))
}

/** The items that lie inside the area; the bbox is checked first so a large list costs one comparison per item outside it. */
export function withinArea<T extends Located>(items: T[], area: PolygonGeometry | MultiPolygonGeometry, bbox: Bbox = bboxOfPositions(flattenPositions(area.coordinates))!): T[] {
  const [west, south, east, north] = bbox
  return items.filter((item) => item.lng >= west && item.lng <= east && item.lat >= south && item.lat <= north && inShape([item.lng, item.lat], area))
}

export const round = (value: number, digits = 6) => Number(value.toFixed(digits))

/** Convex hull of positions (monotone chain), closed, counter-clockwise; fewer than three distinct positions give undefined. */
export function convexHull(positions: readonly Position[]): Position[] | undefined {
  const unique = [...new Map(positions.map((position) => [`${position[0]},${position[1]}`, position])).values()].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  if (unique.length < 3) return undefined
  const cross = (o: Position, a: Position, b: Position) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const build = (points: Position[]) => {
    const hull: Position[] = []
    for (const point of points) {
      while (hull.length >= 2 && cross(hull[hull.length - 2]!, hull[hull.length - 1]!, point) <= 0) hull.pop()
      hull.push(point)
    }
    hull.pop()
    return hull
  }
  const hull = [...build(unique), ...build([...unique].reverse())]
  return hull.length < 3 ? undefined : [...hull, hull[0]!]
}

/** Extent of the grid cell a server cluster of radius `radius` pixels occupies around its position at a zoom: the cluster's area when its members are not listed. */
export function clusterCell([lng, lat]: Position, zoom: number, radius: number): Bbox {
  const world = 512 * 2 ** zoom
  const half = radius / 2
  const x = ((lng + 180) / 360) * world
  const sin = Math.sin((lat * Math.PI) / 180)
  const y = (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * world
  const toLng = (px: number) => (px / world) * 360 - 180
  const toLat = (py: number) => {
    const n = Math.PI - (2 * Math.PI * py) / world
    return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)))
  }
  return [toLng(x - half), toLat(y + half), toLng(x + half), toLat(y - half)].map((n) => Number(n.toFixed(6))) as Bbox
}

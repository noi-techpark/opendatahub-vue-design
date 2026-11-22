// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { MapFeature, MapPoint, MapShape } from '../../components/maps/MapView/MapView.vue'
import { bboxOfShape, centerOfBbox } from './geo'
import type { Bbox, Position } from './types'

/** A feature as the map holds it: the caller's object plus what drawing and searching need, computed once. */
export interface SceneFeature {
  source: MapFeature
  id: string
  label: string
  /** Lowercased, accent-free label for searching. */
  haystack: string
  isShape: boolean
  /** Point coordinates, or the centre of a shape's bounding box. */
  position: Position
  bbox: Bbox
}

export const isShape = (feature: MapFeature): feature is MapShape => 'geometry' in feature

/** Case- and accent-insensitive form of a string, for matching what someone types against labels. */
export function fold(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

export function sceneFeatures(list: readonly MapFeature[]): SceneFeature[] {
  return list.map((source) => {
    const shape = isShape(source)
    const bbox: Bbox = shape ? bboxOfShape(source.geometry) : [source.lng, source.lat, source.lng, source.lat]
    return { source, id: source.id, label: source.label, haystack: fold(source.label), isShape: shape, position: shape ? centerOfBbox(bbox) : [(source as MapPoint).lng, (source as MapPoint).lat], bbox }
  })
}

/** How a kind looks, resolved once per update: the page's choice for it or the hash, and its default letter. */
export interface KindLook {
  pin: (kind: string) => string
  shape: (kind: string) => string
  initial: (kind: string) => string | undefined
}

export interface Collections {
  points: GeoJSON.FeatureCollection
  shapes: GeoJSON.FeatureCollection
}

// Properties stay minimal: for thousands of places they are copied to the worker and into every tile.
export function collectionsOf(features: readonly SceneFeature[], look: KindLook): Collections {
  const points: GeoJSON.Feature[] = []
  const shapes: GeoJSON.Feature[] = []
  for (const { source, id, isShape: shape } of features) {
    const properties: Record<string, unknown> = { id }
    if (source.kind) properties.kind = source.kind
    if (source.dimmed) properties.dimmed = true
    if (shape) {
      if (source.kind) properties.color = look.shape(source.kind)
      shapes.push({ type: 'Feature', geometry: (source as MapShape).geometry, properties })
    } else {
      const point = source as MapPoint
      if (point.kind) properties.color = look.pin(point.kind)
      const initial = point.initial ?? (point.kind ? look.initial(point.kind) : undefined)
      if (initial) properties.initial = initial
      points.push({ type: 'Feature', geometry: { type: 'Point', coordinates: [point.lng, point.lat] }, properties })
    }
  }
  return { points: { type: 'FeatureCollection', features: points }, shapes: { type: 'FeatureCollection', features: shapes } }
}

export function unionBbox(features: readonly SceneFeature[]): Bbox | undefined {
  let box: Bbox | undefined
  for (const { bbox } of features) {
    box = box ? [Math.min(box[0], bbox[0]), Math.min(box[1], bbox[1]), Math.max(box[2], bbox[2]), Math.max(box[3], bbox[3])] : [...bbox]
  }
  return box
}

export function inBbox([lng, lat]: Position, [west, south, east, north]: Bbox): boolean {
  return lng >= west && lng <= east && lat >= south && lat <= north
}

export function distance2([lng, lat]: Position, [lng2, lat2]: Position): number {
  return (lng - lng2) ** 2 + (lat - lat2) ** 2
}

/** Features whose label contains the query, those that start with it first, then alphabetically; at most `limit`, with the number found. */
export function matchFeatures(features: readonly SceneFeature[], query: string, limit: number): { items: SceneFeature[]; total: number } {
  const needle = fold(query.trim())
  const starts: SceneFeature[] = []
  const contains: SceneFeature[] = []
  for (const feature of features) {
    const at = feature.haystack.indexOf(needle)
    if (at === 0) starts.push(feature)
    else if (at > 0) contains.push(feature)
  }
  const byLabel = (a: SceneFeature, b: SceneFeature) => a.label.localeCompare(b.label)
  const found = [...starts.sort(byLabel), ...contains.sort(byLabel)]
  return { items: found.slice(0, limit), total: found.length }
}

// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { MapFeature, MapPoint, MapShape } from '../../components/maps/MapView/MapView.vue'
import type { MapFeatureInput, MapLayerFeature } from './contract'
import { holdsOnBothBasemaps } from './colors'
import { bboxOfShape, centerOfBbox } from './geo'
import type { Bbox, Position } from './types'

/** A feature as the map holds it: the caller's object plus what drawing and searching need, computed once. */
export interface SceneFeature {
  source: MapFeature
  /** What `selected`, the list and the pins share: the record's id, prefixed by the layer's (`layer:id`) when layers are passed. */
  id: string
  /** The layer the feature is on; a page that passes `points` or `features` gets one implicit layer per kind. */
  layerId: string
  /** The source's own record id. */
  recordId: string
  parentId?: string
  titleLang?: string
  state?: MapLayerFeature['state']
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
    return {
      source,
      id: source.id,
      layerId: source.kind ?? '',
      recordId: source.id,
      label: source.label,
      haystack: fold(source.label),
      isShape: shape,
      position: shape ? centerOfBbox(bbox) : [(source as MapPoint).lng, (source as MapPoint).lat],
      bbox,
    }
  })
}

export const layerKey = (layerId: string, recordId: string) => `${layerId}:${recordId}`

/** The features of one layer: the page's inputs as the map's own internal features. */
export function layerSceneFeatures(layerId: string, kind: string, inputs: readonly MapFeatureInput[], initial?: string): SceneFeature[] {
  const out: SceneFeature[] = []
  for (const input of inputs) {
    const id = layerKey(layerId, input.id)
    const dimmed = input.state === 'dimmed' || input.state === 'stale' || input.state === 'inactive' || undefined
    const geometry = input.geometry
    const shape = geometry.type !== 'Point'
    const source: MapFeature = shape
      ? { id, label: input.title, kind, geometry: geometry as MapShape['geometry'], dimmed, properties: input.properties }
      : { id, label: input.title, kind, lng: (geometry as { coordinates: Position }).coordinates[0], lat: (geometry as { coordinates: Position }).coordinates[1], initial, dimmed, properties: input.properties }
    const bbox: Bbox = shape ? bboxOfShape(geometry as MapShape['geometry']) : [(source as MapPoint).lng, (source as MapPoint).lat, (source as MapPoint).lng, (source as MapPoint).lat]
    out.push({
      source,
      id,
      layerId,
      recordId: input.id,
      parentId: input.parentId,
      titleLang: input.titleLang,
      state: input.state,
      label: input.title,
      haystack: fold(input.title),
      isShape: shape,
      position: shape ? centerOfBbox(bbox) : [(source as MapPoint).lng, (source as MapPoint).lat],
      bbox,
    })
  }
  return out
}

/** The feature as events and slots hand it back. */
export function recordOfScene(feature: SceneFeature, layerKind?: string): MapLayerFeature {
  const { source } = feature
  const point = !feature.isShape
  return {
    layerId: feature.layerId,
    id: feature.recordId,
    title: feature.label,
    titleLang: feature.titleLang,
    kind: source.kind ?? layerKind,
    properties: source.properties ?? {},
    geometry: point ? { type: 'Point', coordinates: [(source as MapPoint).lng, (source as MapPoint).lat] } : (source as MapShape).geometry,
    parentId: feature.parentId,
    state: feature.state ?? (source.dimmed ? 'dimmed' : undefined),
  }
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
export function collectionsOf(features: readonly SceneFeature[], look: KindLook, options: { withLayer?: boolean; style?: (feature: SceneFeature) => Partial<{ color: string; state: string; label: string; bearing: number }> | undefined } = {}): Collections {
  const points: GeoJSON.Feature[] = []
  const shapes: GeoJSON.Feature[] = []
  for (const feature of features) {
    const { source, id, isShape: shape } = feature
    const properties: Record<string, unknown> = { id }
    if (options.withLayer) properties.layer = feature.layerId
    if (source.kind) properties.kind = source.kind
    if (source.dimmed) properties.dimmed = true
    if (shape) {
      if (source.kind) properties.color = look.shape(source.kind)
      const styled = options.style?.(feature)
      if (styled?.color && holdsOnBothBasemaps(styled.color)) properties.color = styled.color
      if (styled?.state === 'dimmed' || styled?.state === 'inactive') properties.dimmed = true
      shapes.push({ type: 'Feature', geometry: (source as MapShape).geometry, properties })
    } else {
      const point = source as MapPoint
      if (point.kind) properties.color = look.pin(point.kind)
      const styled = options.style?.(feature)
      if (styled?.color) properties.color = styled.color
      if (styled?.state) properties.state = styled.state
      if (styled?.state === 'dimmed' || styled?.state === 'inactive') properties.dimmed = true
      if (styled?.label) properties.label = styled.label
      if (styled?.bearing !== undefined) properties.bearing = styled.bearing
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

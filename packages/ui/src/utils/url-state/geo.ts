// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Codecs for places: an area, a bounding box, a map view and a selected record (docs/adr/0002).

import { parseShape, simplifyShape, validateShape } from '../maps/shape'
import type { Shape } from '../maps/shape'
import type { Bbox, Position } from '../maps/types'
import { toWkt } from '../maps/wkt'
import { decimal, toNumber } from './codecs'
import type { Codec, HistoryMode } from './codecs'

const lngOk = (value: number) => value >= -180 && value <= 180
const latOk = (value: number) => value >= -90 && value <= 90

/** West, south, east and north, `w,s,e,n`, as the catalog's `bbox` parameter takes them. */
export function bbox(options: { history?: HistoryMode } = {}): Codec<Bbox | undefined> {
  return {
    default: undefined,
    history: options.history ?? 'replace',
    parse(values) {
      const parts = (values[0] ?? '').split(',').map(toNumber)
      if (parts.length !== 4 || parts.some((part) => part === undefined)) return undefined
      const [west, south, east, north] = parts as Bbox
      return lngOk(west) && lngOk(east) && latOk(south) && latOk(north) && south <= north ? [west, south, east, north] : undefined
    },
    format: (value) => (value ? [value.map((part) => decimal(part, 5)).join(',')] : []),
  }
}

/** A GeoJSON Polygon or MultiPolygon in the older links of discovery, which carried it as JSON. */
function fromGeoJson(text: string): Shape | undefined {
  try {
    const geometry = JSON.parse(text) as { type?: string; coordinates?: unknown }
    if (geometry.type !== 'Polygon' && geometry.type !== 'MultiPolygon') return undefined
    return parseShape(toWkt(geometry as never)).shape
  } catch {
    return undefined
  }
}

/** WKT without the spaces that only make it readable, which a URL pays for. */
const compact = (wkt: string) => wkt.replace(/, /g, ',').replace(/^([A-Z]+) \(/, '$1(')

export interface ShapeOptions {
  /** Also read the GeoJSON older discovery links carry; links are always written as WKT. */
  acceptGeoJson?: boolean
  history?: HistoryMode
}

/**
 * An area as WKT, the form and the name of the catalog's `shape` search parameter, held to the limits of
 * catalog ADR 0033. A shape over the limits is invalid on read; on write it is rounded and simplified,
 * and one that cannot be made to fit is not written (the editor has refused it already).
 */
export function shape(options: ShapeOptions = {}): Codec<Shape | undefined> {
  return {
    default: undefined,
    history: options.history ?? 'push',
    parse(values) {
      const raw = (values[0] ?? '').trim()
      const parsed = options.acceptGeoJson && raw.startsWith('{') ? fromGeoJson(raw) : parseShape(raw).shape
      return parsed && !validateShape(parsed) ? parsed : undefined
    },
    format(value) {
      const wkt = value ? simplifyShape(value).wkt : undefined
      return wkt ? [compact(wkt)] : []
    },
  }
}

export interface MapViewport {
  center: Position
  zoom: number
}

/** Decimals of a coordinate at a zoom, as OpenStreetMap writes its own links: finer as the map closes in. */
export const coordinateDigits = (zoom: number): number => Math.max(0, Math.ceil(Math.log2(zoom)))

/**
 * The map's view as `zoom/lat/lon`, the order of OpenStreetMap's `#map=`. Precision follows the zoom,
 * so two views a pixel apart write the same text and a pan that moves nothing visible writes nothing.
 */
export function mapView(options: { history?: HistoryMode } = {}): Codec<MapViewport | undefined> {
  return {
    default: undefined,
    history: options.history ?? 'replace',
    parse(values) {
      const parts = (values[0] ?? '').split('/').map(toNumber)
      if (parts.length !== 3 || parts.some((part) => part === undefined)) return undefined
      const [zoom, lat, lng] = parts as [number, number, number]
      return zoom >= 0 && zoom <= 24 && latOk(lat) && lngOk(lng) ? { zoom, center: [lng, lat] } : undefined
    },
    format(value) {
      if (!value) return []
      const zoom = Number(value.zoom.toFixed(2))
      const digits = coordinateDigits(zoom)
      return [[decimal(zoom, 2), decimal(value.center[1], digits), decimal(value.center[0], digits)].join('/')]
    },
  }
}

/** A record on a map: its layer and its id, as `layer:id`, the form of the map's `selected`. */
export interface Selection {
  layer: string
  id: string
}

export const selectionKey = ({ layer, id }: Selection): string => `${layer}:${id}`

/** The layer ends at the first colon; the id may hold more. */
export function parseSelectionKey(key: string): Selection | undefined {
  const split = key.indexOf(':')
  return split > 0 && split < key.length - 1 ? { layer: key.slice(0, split), id: key.slice(split + 1) } : undefined
}

export function selection(options: { history?: HistoryMode } = {}): Codec<Selection | undefined> {
  return {
    default: undefined,
    history: options.history ?? 'push',
    parse: (values) => parseSelectionKey(values[0] ?? ''),
    format: (value) => (value && !value.layer.includes(':') && value.id ? [selectionKey(value)] : []),
  }
}

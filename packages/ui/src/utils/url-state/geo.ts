// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Codecs for places: an area, a bounding box, a map view, its layer list and layer filter, and a selected record (docs/adr/0002).

import { decodeLayerFilter, encodeLayerFilter } from '../maps/layerFilters'
import type { LayerFilter } from '../maps/layerFilters'
import { parseShape, simplifyShape, validateShape } from '../maps/shape'
import type { Shape } from '../maps/shape'
import type { Bbox, Position } from '../maps/types'
import { decimal, list, text, toNumber } from './codecs'
import type { Codec, HistoryMode } from './codecs'

const lngOk = (value: number) => value >= -180 && value <= 180
const latOk = (value: number) => value >= -90 && value <= 90

/** West, south, east and north, `w,s,e,n`. */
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

/** WKT without the spaces that only make it readable, which a URL pays for. */
const compact = (wkt: string) => wkt.replace(/, /g, ',').replace(/^([A-Z]+) \(/, '$1(')

export interface ShapeOptions {
  history?: HistoryMode
}

/**
 * An area as a WKT POLYGON or MULTIPOLYGON, held to the shape module's limits. A shape over the limits is invalid on read; on write it is rounded and simplified,
 * and one that cannot be made to fit is not written (the editor has refused it already).
 */
export function shape(options: ShapeOptions = {}): Codec<Shape | undefined> {
  return {
    default: undefined,
    history: options.history ?? 'push',
    parse(values) {
      const parsed = parseShape((values[0] ?? '').trim()).shape
      return parsed && !validateShape(parsed) ? parsed : undefined
    },
    format(value) {
      const wkt = value ? simplifyShape(value).wkt : undefined
      return wkt ? [compact(wkt)] : []
    },
  }
}

/**
 * The ids of the layers switched on, a comma-separated list; absent means all are on. An id holds no
 * whitespace or comma.
 */
export function layerIds(options: { history?: HistoryMode } = {}): Codec<string[] | undefined> {
  return list(text({ pattern: /^[^\s,]+$/, maxLength: 120 }), { optional: true, history: options.history ?? 'replace' })
}

export interface MapViewport {
  center: Position
  zoom: number
}

/**
 * Decimals of a coordinate at a zoom: a pixel of a 512 px tile map is 360 / (512 * 2^zoom) degrees of
 * longitude (less of latitude), the digits that resolve it plus one, so the written view reopens within
 * a tenth of a pixel of where it was.
 */
export const coordinateDigits = (zoom: number): number => Math.max(0, Math.ceil(Math.log10((2 ** zoom * 512) / 360))) + 1

/**
 * The map's view as `zoom/lat/lon`, the order of OpenStreetMap's `#map=`. Precision follows the zoom
 * (`coordinateDigits`), so the text is as short as a view finer than a pixel allows.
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

/** A record on a map: its layer and its id, as `layer:id`, the form of the map's `selected`. A layer id holds no colon. */
export interface Selection {
  layer: string
  id: string
}

// Both checks: a library build fixes `import.meta.env.DEV` for good, and `process` does not exist in a browser that no bundler fed.
const development = (import.meta as { env?: { DEV?: boolean } }).env?.DEV === true || (typeof process !== 'undefined' && process.env.NODE_ENV !== 'production')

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
    format(value) {
      if (!value?.id) return []
      if (value.layer.includes(':')) {
        if (development) throw new Error(`selection: the layer id "${value.layer}" holds a colon, which ends the layer in <layer>:<id>`)
        return []
      }
      return [selectionKey(value)]
    },
  }
}

/**
 * The map's layer filter, `active:true;origin:A22|FAMAS`, in the form the tiles take it, so the page's
 * parameter, under whatever name the app gives it, and the tiles' read the same. Malformed or past the server's limits is invalid.
 */
export function layerFilter(options: { history?: HistoryMode } = {}): Codec<LayerFilter> {
  return {
    default: {},
    history: options.history ?? 'push',
    parse: (values) => decodeLayerFilter(values[0] ?? ''),
    format(value) {
      const text = encodeLayerFilter(value)
      return text ? [text] : []
    },
  }
}

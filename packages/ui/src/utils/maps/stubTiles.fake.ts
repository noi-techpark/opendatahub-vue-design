// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// A geo-api stand-in for stories: vector tiles of made-up stations behind a MapLibre protocol, with
// their filters and the `filter` parameter applied as the server applies it, and a delay so a story
// can change the filter while tiles still load. Every request is kept in `requests`.
import { decodeLayerFilter } from './layerFilters'
import type { LayerFilterSpec } from './layerFilters'

const origins = ['A22', 'FAMAS', 'Bolzano']

export interface StubRequest {
  url: string
  filter: string
  done: boolean
}

export const requests: StubRequest[] = []

/** The filters of the stub layer, as `…/filters` answers them. */
export const stubFilters: LayerFilterSpec[] = [
  { name: 'active', type: 'bool', values: [{ value: 'true', count: 600 }, { value: 'false', count: 300 }], other: 0 },
  { name: 'origin', type: 'enum', values: origins.map((value) => ({ value, count: 300 })), other: 0 },
]

function varint(out: number[], value: number) {
  while (value > 127) {
    out.push((value & 127) | 128)
    value = Math.floor(value / 128)
  }
  out.push(value)
}
const key = (out: number[], field: number, wire: number) => varint(out, (field << 3) | wire)
const bytes = (out: number[], field: number, data: number[]) => {
  key(out, field, 2)
  varint(out, data.length)
  out.push(...data)
}
const text = (out: number[], field: number, value: string) => bytes(out, field, [...new TextEncoder().encode(value)])
const zigzag = (n: number) => (n << 1) ^ (n >> 31)

/** One MVT layer `points` of point features with string and boolean properties. */
function encodeTile(points: Array<{ id: number; x: number; y: number; properties: Record<string, string | boolean> }>): Uint8Array {
  const keys: string[] = []
  const values: Array<string | boolean> = []
  const index = <T>(list: T[], item: T) => (list.includes(item) ? list.indexOf(item) : list.push(item) - 1)
  const layer: number[] = []
  key(layer, 15, 0)
  varint(layer, 2)
  text(layer, 1, 'points')
  for (const point of points) {
    const feature: number[] = []
    key(feature, 1, 0)
    varint(feature, point.id)
    const tags: number[] = []
    for (const [name, value] of Object.entries(point.properties)) {
      varint(tags, index(keys, name))
      varint(tags, index(values, value))
    }
    bytes(feature, 2, tags)
    key(feature, 3, 0)
    varint(feature, 1)
    const geometry: number[] = []
    for (const n of [9, zigzag(point.x), zigzag(point.y)]) varint(geometry, n)
    bytes(feature, 4, geometry)
    bytes(layer, 2, feature)
  }
  for (const name of keys) text(layer, 3, name)
  for (const value of values) {
    const encoded: number[] = []
    if (typeof value === 'boolean') {
      key(encoded, 7, 0)
      varint(encoded, value ? 1 : 0)
    } else text(encoded, 1, value)
    bytes(layer, 4, encoded)
  }
  key(layer, 5, 0)
  varint(layer, 4096)
  const tile: number[] = []
  bytes(tile, 3, layer)
  return new Uint8Array(tile)
}

/**
 * The nine stations of a tile that pass the filter of its URL. With `records` in the URL, `data` is JSON whose `record`
 * is a record id two neighbouring features share, as the parts of one record do: `R<z>-<x>-<y>-<i / 2>`.
 */
export function stubTile(url: string): Uint8Array {
  const [, z, x, y] = /(\d+)\/(\d+)\/(\d+)\.pbf/.exec(url)!.map(Number) as [number, number, number, number]
  const params = new URL(url.replace(/^stub:/, 'http:')).searchParams
  const filter = decodeLayerFilter(params.get('filter') ?? '') ?? {}
  const records = params.has('records')
  const points = Array.from({ length: 9 }, (_, i) => {
    const record = `R${z}-${x}-${y}-${Math.floor(i / 2)}`
    const data = records ? JSON.stringify({ title: `Place ${record}`, record }) : `Station ${z}/${x}/${y} ${i}`
    const properties = { id: `${z}-${x}-${y}-${i}`, data, active: i % 3 !== 0, origin: origins[i % 3]! }
    return { id: ((x * 31 + y) * 9 + i) % 2 ** 31, x: 512 + (i % 3) * 1536, y: 512 + Math.floor(i / 3) * 1536, properties }
  }).filter(({ properties }) => Object.entries(filter).every(([name, accepted]) => accepted.includes(String(properties[name as keyof typeof properties]))))
  return encodeTile(points)
}

/** Registers `stub://` with MapLibre: tiles answer after `delay` ms; any URL ending in `/filters` is for `fetch`, see `stubFetch`. */
export function registerStubTiles(maplibre: { addProtocol: (name: string, load: (params: { url: string }) => Promise<{ data: ArrayBuffer }>) => void }, delay = 800) {
  // A browser test reads what was asked for here.
  Object.assign(globalThis, { stubTileRequests: requests })
  maplibre.addProtocol('stub', async ({ url }) => {
    const request: StubRequest = { url, filter: new URL(url.replace(/^stub:/, 'http:')).searchParams.get('filter') ?? '', done: false }
    requests.push(request)
    await new Promise((resolve) => setTimeout(resolve, delay))
    request.done = true
    return { data: stubTile(url).buffer as ArrayBuffer }
  })
}

/** A `fetch` that answers the stub layer's filters URL and passes everything else on. */
export function stubFetch(real: typeof fetch): typeof fetch {
  return async (input, init) => (String(input).startsWith('stub://') && String(input).endsWith('/filters') ? new Response(JSON.stringify({ filters: stubFilters })) : real(input, init))
}

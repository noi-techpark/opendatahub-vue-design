// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { defaultTileProperties } from './contract'
import type { MapTileProperties } from './contract'
import { pinClusterRadius } from './pinImage'

// Reading geo-api vector tiles. A tile feature is a record's id and, in `data`, either its bare
// name or the JSON text of the properties the `jsonselector` query asked for. A cluster feature
// has `cluster`, `count` and, for small clusters, `members`: a JSON list of `{ id, data }`.

export interface TileClustering {
  /** Pixel radius within which the server merges points; defaults to the one at which pins do not overlap. */
  radius?: number
  /** Last zoom level at which the server still clusters. */
  maxZoom?: number
}

/** Adds the clustering the caller asked for to a tile URL template, unless the template sets it already; `radius` is the one used when `clustering` names none. */
export function withClustering(url: string, clustering: TileClustering | false, radius: number = pinClusterRadius): string {
  const extra: string[] = []
  const missing = (name: string) => !new RegExp(`[?&]${name}=`, 'i').test(url)
  if (clustering === false) {
    if (missing('enableclustering')) extra.push('enableclustering=false')
  } else {
    if (missing('clusterradius')) extra.push(`clusterradius=${clustering.radius ?? radius}`)
    if (missing('clustermaxzoom')) extra.push(`clustermaxzoom=${clustering.maxZoom ?? 16}`)
  }
  return extra.length ? `${url}${url.includes('?') ? '&' : '?'}${extra.join('&')}` : url
}

// Attributes that describe the tile feature, not the record behind it.
const tileKeys = new Set(['data', 'count', 'cluster', 'members', 'counts', 'key', 'geom_type'])

function parseObject(value: unknown): Record<string, unknown> | undefined {
  if (value && typeof value === 'object') return value as Record<string, unknown>
  if (typeof value !== 'string' || !value.trim().startsWith('{') || value.length > MAX_JSON) return undefined
  try {
    const parsed: unknown = JSON.parse(value)
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : undefined
  } catch {
    return undefined
  }
}

/** The record's own properties: the tile's, minus its bookkeeping, with the JSON `data` merged in; a bare `data` string becomes `name`. */
export function recordOf(properties: Record<string, unknown>): Record<string, unknown> {
  // No prototype, and no `__proto__` key from a hostile tile.
  const own: Record<string, unknown> = Object.create(null) as Record<string, unknown>
  for (const [key, value] of Object.entries(properties)) if (!tileKeys.has(key) && key !== '__proto__') own[key] = value
  const parsed = parseObject(properties.data)
  if (parsed) {
    for (const [key, value] of Object.entries(parsed)) if (key !== '__proto__') own[key] = value
  } else if (typeof properties.data === 'string' && properties.data && !isOversized(properties.data)) own.name = properties.data
  return own
}

/** Whether a tile's `data` is past the size the component reads (MAP-1300): it is ignored, not shown as a name. */
export const isOversized = (data: unknown) => typeof data === 'string' && data.length > MAX_JSON

/** A string or number as text: trimmed, undefined when empty. */
export const trimmedText = (value: unknown) => (typeof value === 'string' ? value.trim() || undefined : typeof value === 'number' ? String(value) : undefined)

/** Name of a record: its `labelProperty`, else `title`, `name` or `Shortname`, else its id. */
export function labelOf(record: Record<string, unknown>, labelProperty?: string, idProperty = 'id'): string {
  const candidates = [labelProperty && record[labelProperty], record.title, record.name, record.Shortname, record[idProperty]]
  for (const candidate of candidates) {
    const found = trimmedText(candidate)
    if (found) return found
  }
  return ''
}

/** A record's own id, from a property of its record; undefined when absent or empty. */
export const recordIdOf = (record: Record<string, unknown>, recordIdProperty: string): string | undefined => trimmedText(record[recordIdProperty])

export interface TileMember {
  id: string
  label: string
}

/** The records a cluster feature lists, when the server sent them (it does for small clusters only), by record id when `recordIdProperty` is given. */
export function membersOf(properties: Record<string, unknown>, labelProperty?: string, idProperty = 'id', names: MapTileProperties = defaultTileProperties, recordIdProperty?: string): TileMember[] {
  let list: unknown = properties[names.members]
  if (typeof list === 'string') {
    if (list.length > MAX_JSON) return []
    try {
      list = JSON.parse(list)
    } catch {
      return []
    }
  }
  if (!Array.isArray(list)) return []
  return list.flatMap((member: unknown) => {
    if (!member || typeof member !== 'object') return []
    const record = recordOf(member as Record<string, unknown>)
    const tileId = trimmedText((member as Record<string, unknown>)[idProperty])
    const id = (recordIdProperty ? recordIdOf(record, recordIdProperty) : undefined) ?? tileId
    return id ? [{ id, label: labelOf(record, labelProperty, idProperty) || id }] : []
  })
}

/** Number of records a tile feature stands for: its count, 1 for a single record. */
export function countOf(properties: Record<string, unknown>, names: MapTileProperties = defaultTileProperties): number {
  const count = Number(properties[names.count])
  return Number.isFinite(count) && count > 0 ? count : 1
}

/** Whether a point feature is a cluster. Lines and areas are never clusters, whatever flag or count they carry (MAP-201): the caller passes only points here. */
export function isClusterFeature(properties: Record<string, unknown>, names: MapTileProperties = defaultTileProperties): boolean {
  return properties[names.cluster] === true || properties[names.cluster] === 'true' || Number(properties[names.count]) > 1
}

/** The records per layer key that a cluster says it holds; a malformed or oversized value is ignored. */
export function countsOf(properties: Record<string, unknown>, names: MapTileProperties = defaultTileProperties): Record<string, number> | undefined {
  let value: unknown = properties[names.counts]
  if (typeof value === 'string') {
    if (value.length > MAX_JSON) return undefined
    try {
      value = JSON.parse(value)
    } catch {
      return undefined
    }
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined
  const counts: Record<string, number> = Object.create(null) as Record<string, number>
  for (const [key, n] of Object.entries(value)) if (Number.isFinite(Number(n)) && Number(n) > 0) counts[key] = Number(n)
  return Object.keys(counts).length ? counts : undefined
}

/** The layer keys of a feature or cluster: the comma-joined `key`. */
export function keysOf(properties: Record<string, unknown>, names: MapTileProperties = defaultTileProperties): string[] {
  const key = properties[names.key]
  return typeof key === 'string' && key ? key.split(',') : []
}

/** Longest JSON text read from a tile attribute (MAP-1300). */
export const MAX_JSON = 100_000

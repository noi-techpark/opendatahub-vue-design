// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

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

/** Adds the clustering the caller asked for to a tile URL template, unless the template sets it already. */
export function withClustering(url: string, clustering: TileClustering | false): string {
  const extra: string[] = []
  const missing = (name: string) => !new RegExp(`[?&]${name}=`, 'i').test(url)
  if (clustering === false) {
    if (missing('enableclustering')) extra.push('enableclustering=false')
  } else {
    if (missing('clusterradius')) extra.push(`clusterradius=${clustering.radius ?? pinClusterRadius}`)
    if (missing('clustermaxzoom')) extra.push(`clustermaxzoom=${clustering.maxZoom ?? 16}`)
  }
  return extra.length ? `${url}${url.includes('?') ? '&' : '?'}${extra.join('&')}` : url
}

// Attributes that describe the tile feature, not the record behind it.
const tileKeys = new Set(['data', 'count', 'cluster', 'members', 'geom_type'])

function parseObject(value: unknown): Record<string, unknown> | undefined {
  if (value && typeof value === 'object') return value as Record<string, unknown>
  if (typeof value !== 'string' || !value.trim().startsWith('{')) return undefined
  try {
    const parsed: unknown = JSON.parse(value)
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : undefined
  } catch {
    return undefined
  }
}

/** The record's own properties: the tile's, minus its bookkeeping, with the JSON `data` merged in; a bare `data` string becomes `name`. */
export function recordOf(properties: Record<string, unknown>): Record<string, unknown> {
  const own: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(properties)) if (!tileKeys.has(key)) own[key] = value
  const parsed = parseObject(properties.data)
  if (parsed) Object.assign(own, parsed)
  else if (typeof properties.data === 'string' && properties.data) own.name = properties.data
  return own
}

const text = (value: unknown) => (typeof value === 'string' ? value.trim() || undefined : typeof value === 'number' ? String(value) : undefined)

/** Name of a record: its `labelProperty`, else `title`, `name` or `Shortname`, else its id. */
export function labelOf(record: Record<string, unknown>, labelProperty?: string, idProperty = 'id'): string {
  const candidates = [labelProperty && record[labelProperty], record.title, record.name, record.Shortname, record[idProperty]]
  for (const candidate of candidates) {
    const found = text(candidate)
    if (found) return found
  }
  return ''
}

export interface TileMember {
  id: string
  label: string
}

/** The records a cluster feature lists, when the server sent them (it does for small clusters only). */
export function membersOf(properties: Record<string, unknown>, labelProperty?: string, idProperty = 'id'): TileMember[] {
  let list: unknown = properties.members
  if (typeof list === 'string') {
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
    const id = text((member as Record<string, unknown>)[idProperty])
    return id ? [{ id, label: labelOf(record, labelProperty, idProperty) || id }] : []
  })
}

/** Number of records a tile feature stands for: its `count`, 1 for a single record. */
export function countOf(properties: Record<string, unknown>): number {
  const count = Number(properties.count)
  return Number.isFinite(count) && count > 0 ? count : 1
}

export function isClusterFeature(properties: Record<string, unknown>): boolean {
  return properties.cluster === true || properties.cluster === 'true' || Number(properties.count) > 1
}

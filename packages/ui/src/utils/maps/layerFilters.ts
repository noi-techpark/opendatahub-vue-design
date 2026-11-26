// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Layer filters of geo-api tiles: which attributes a layer declares, read from the filters URL next
// to its tiles, and the `filter` parameter that narrows its tiles before the server clusters them.
// `name:v|v;name:v`: values of one name are alternatives, names must all hold.

/** Values per attribute name: a feature passes when, for every name, its value is one of the listed. */
export type LayerFilter = Record<string, string[]>

export interface LayerFilterValue {
  /** The attribute's text as the tile filter compares it; `true` or `false` for a `bool`. */
  value: string
  /** Features that carry it. */
  count: number
}

/** One attribute a layer declares, as the filters URL lists it. */
export interface LayerFilterSpec {
  name: string
  type: 'bool' | 'enum'
  /** The most frequent first, at most 200. */
  values: LayerFilterValue[]
  /** Features whose value is not in `values`. */
  other: number
}

/** What one `filter` may hold: the server's clauses and values, and a `length` of the percent-encoded parameter that keeps a tile URL well inside the URL budget and the edge's request line. */
export const layerFilterLimits = { clauses: 16, values: 100, length: 4096 } as const

const NAME = /^[A-Za-z0-9_]{1,64}$/
const TILE_PATH = /\/\{z\}\/\{x\}\/\{y\}\.pbf(?:\?([^#]*))?$/
const MAX_VALUES = 200

/**
 * The filters URL of a tile URL template: `/{z}/{x}/{y}.pbf?…` becomes `/filters`, keeping only the
 * `keys` of a merged layer. Undefined for a template of another shape.
 */
export function filtersUrl(tileUrl: string): string | undefined {
  const match = TILE_PATH.exec(tileUrl)
  if (!match) return undefined
  const keys = (match[1] ?? '').split('&').find((part) => part.startsWith('keys='))
  return `${tileUrl.slice(0, match.index)}/filters${keys ? `?${keys}` : ''}`
}

/** The filters URL of a merged layer for only some of its keys. */
export const keysFiltersUrl = (url: string, keys: readonly string[]) => url.replace(/\?keys=[^&#]*/, `?keys=${keys.map(encodeURIComponent).join(',')}`)

/** For the filters URL of a merged layer (`…/layers/filters?keys=a,b`), the filters URL of each key; empty for any other. */
export function keyFiltersUrls(url: string): Array<{ key: string; url: string }> {
  const match = /^(.*)\/layers\/filters\?keys=([^&#]*)$/.exec(url)
  if (!match) return []
  let keys: string
  try {
    keys = decodeURIComponent(match[2]!)
  } catch {
    return []
  }
  return keys
    .split(',')
    .filter(Boolean)
    .map((key) => ({ key, url: `${match[1]}/layer/${encodeURIComponent(key)}/filters` }))
}

const escape = (value: string) => value.replace(/[\\|;:]/g, (char) => `\\${char}`)

/** The filter with empty clauses dropped, values without repeats, names and values sorted: one filter, one text, one cached tile. */
export function normalizeLayerFilter(filter: LayerFilter): LayerFilter {
  const out: LayerFilter = Object.create(null) as LayerFilter
  for (const name of Object.keys(filter).sort()) {
    const values = [...new Set(filter[name])].sort()
    if (values.length) out[name] = values
  }
  return out
}

/** The `filter` parameter's text before percent-encoding; empty for no filter. */
export function encodeLayerFilter(filter: LayerFilter): string {
  return Object.entries(normalizeLayerFilter(filter))
    .map(([name, values]) => `${name}:${values.map(escape).join('|')}`)
    .join(';')
}

/** Splits at every unescaped `separator`; undefined for an escape of anything but `\ | ; :`. */
function splitEscaped(text: string, separator: string): string[] | undefined {
  const parts: string[] = []
  let current = ''
  for (let index = 0; index < text.length; index++) {
    const char = text[index]!
    if (char === '\\') {
      const next = text[index + 1]
      if (next === undefined || !'\\|;:'.includes(next)) return undefined
      current += char + next
      index++
    } else if (char === separator) {
      parts.push(current)
      current = ''
    } else current += char
  }
  parts.push(current)
  return parts
}

const unescape = (value: string) => value.replace(/\\(.)/g, '$1')

const encodedLength = (text: string): number => {
  try {
    return encodeURIComponent(text).length
  } catch {
    return Infinity
  }
}

// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u001f\u007f-\u009f]/

/** Reads a `filter` text back; undefined when it is malformed, holds a control character, names a name twice or is past the limits. Empty text is no filter. */
export function decodeLayerFilter(text: string): LayerFilter | undefined {
  if (encodedLength(text) > layerFilterLimits.length || CONTROL.test(text)) return undefined
  if (text === '') return Object.create(null) as LayerFilter
  const clauses = splitEscaped(text, ';')
  if (!clauses || clauses.length > layerFilterLimits.clauses) return undefined
  const filter: LayerFilter = Object.create(null) as LayerFilter
  for (const clause of clauses) {
    const colon = clause.indexOf(':')
    const name = clause.slice(0, colon)
    if (colon < 0 || !NAME.test(name) || Object.hasOwn(filter, name)) return undefined
    const values = splitEscaped(clause.slice(colon + 1), '|')
    if (!values || values.length > layerFilterLimits.values || values.some((value) => splitEscaped(value, ':')!.length > 1)) return undefined
    filter[name] = values.map(unescape)
  }
  return normalizeLayerFilter(filter)
}

/** Which of the server's limits the filter breaks, if any; a page refuses a choice that would break one. */
export function layerFilterProblem(filter: LayerFilter): 'clauses' | 'values' | 'length' | undefined {
  const normal = normalizeLayerFilter(filter)
  const names = Object.keys(normal)
  if (names.length > layerFilterLimits.clauses) return 'clauses'
  if (names.some((name) => normal[name]!.length > layerFilterLimits.values)) return 'values'
  if (encodedLength(encodeLayerFilter(normal)) > layerFilterLimits.length) return 'length'
  return undefined
}

/**
 * The part of a filter one layer takes: the names it declares and, of a `bool`, only `true` and `false`.
 * The server refuses a name the layer does not declare and any other value of a `bool`. A bare name is
 * taken as an `enum`.
 */
export function restrictLayerFilter(filter: LayerFilter, declared: Iterable<string | Pick<LayerFilterSpec, 'name' | 'type'>>): LayerFilter {
  const types = new Map([...declared].map((entry) => (typeof entry === 'string' ? [entry, 'enum'] : [entry.name, entry.type])))
  const out: LayerFilter = Object.create(null) as LayerFilter
  for (const [name, values] of Object.entries(normalizeLayerFilter(filter))) {
    const type = types.get(name)
    const kept = type === 'bool' ? values.filter((value) => value === 'true' || value === 'false') : type ? values : []
    if (kept.length) out[name] = kept
  }
  return out
}

/** The tile URL template with the filter as its `filter` parameter, in place of any it had; an empty filter removes it, an undefined one leaves the template as it is. */
export function withLayerFilter(url: string, filter: LayerFilter | undefined): string {
  if (!filter) return url
  const text = encodeLayerFilter(filter)
  const [path, query] = url.split(/\?(.*)/s, 2) as [string, string | undefined]
  const kept = (query ?? '').split('&').filter((part) => part && !part.startsWith('filter='))
  if (text) kept.push(`filter=${encodeURIComponent(text)}`)
  return kept.length ? `${path}?${kept.join('&')}` : path
}

/** The filters of a filters response; entries that are not of the documented shape are dropped. */
export function parseLayerFilters(body: unknown): LayerFilterSpec[] {
  const list = body && typeof body === 'object' ? (body as { filters?: unknown }).filters : undefined
  if (!Array.isArray(list)) return []
  return list.flatMap((entry: unknown): LayerFilterSpec[] => {
    if (!entry || typeof entry !== 'object') return []
    const { name, type, values, other } = entry as Record<string, unknown>
    if (typeof name !== 'string' || !NAME.test(name) || (type !== 'bool' && type !== 'enum') || !Array.isArray(values)) return []
    const valid = values.flatMap((item: unknown): LayerFilterValue[] => {
      const { value, count } = (item ?? {}) as Record<string, unknown>
      return typeof value === 'string' && typeof count === 'number' && Number.isFinite(count) && count >= 0 && (type === 'enum' || value === 'true' || value === 'false') ? [{ value, count }] : []
    })
    return [{ name, type, values: valid.slice(0, MAX_VALUES), other: typeof other === 'number' && Number.isFinite(other) && other > 0 ? other : 0 }]
  })
}

/** Reads the filters of one filters URL. */
export async function fetchLayerFilters(url: string, fetcher: typeof fetch = fetch, signal?: AbortSignal): Promise<LayerFilterSpec[]> {
  const response = await fetcher(url, { signal, headers: { accept: 'application/json' } })
  if (!response.ok) throw Object.assign(new Error(`${url}: ${response.status}`), { status: response.status })
  return parseLayerFilters(await response.json())
}

/** The attributes of several layers as one list, in name order: counts of a value add up, `bool` only when every layer says so, the most frequent value first. */
export function mergeLayerFilters(lists: ReadonlyArray<readonly LayerFilterSpec[]>): LayerFilterSpec[] {
  const merged = new Map<string, { type: LayerFilterSpec['type']; counts: Map<string, number>; other: number }>()
  for (const spec of lists.flat()) {
    const entry = merged.get(spec.name) ?? { type: spec.type, counts: new Map<string, number>(), other: 0 }
    if (spec.type === 'enum') entry.type = 'enum'
    for (const { value, count } of spec.values) entry.counts.set(value, (entry.counts.get(value) ?? 0) + count)
    entry.other += spec.other
    merged.set(spec.name, entry)
  }
  return [...merged.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([name, { type, counts, other }]) => {
      const values = [...counts.entries()].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count || (a.value < b.value ? -1 : a.value > b.value ? 1 : 0))
      return { name, type, values: values.slice(0, MAX_VALUES), other: other + values.slice(MAX_VALUES).reduce((sum, { count }) => sum + count, 0) }
    })
}

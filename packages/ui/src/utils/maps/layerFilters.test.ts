// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it, vi } from 'vitest'
import {
  decodeLayerFilter,
  encodeLayerFilter,
  fetchLayerFilters,
  filtersUrl,
  keyFiltersUrls,
  layerFilterLimits,
  layerFilterProblem,
  mergeLayerFilters,
  parseLayerFilters,
  restrictLayerFilter,
  withLayerFilter,
} from './layerFilters'

describe('filtersUrl', () => {
  it('turns the tile template of a layer into its filters URL, dropping the tile parameters', () => {
    expect(filtersUrl('https://geo.test/api/tiles/layer/parking.a/{z}/{x}/{y}.pbf?clusterradius=103&jsonselector=name')).toBe('https://geo.test/api/tiles/layer/parking.a/filters')
    expect(filtersUrl('/tiles/layer/parking.a/{z}/{x}/{y}.pbf')).toBe('/tiles/layer/parking.a/filters')
  })

  it('keeps the keys of a merged layer and nothing else', () => {
    expect(filtersUrl('/tiles/layers/{z}/{x}/{y}.pbf?enableclustering=true&keys=a.b,c.d&filter=x%3A1')).toBe('/tiles/layers/filters?keys=a.b,c.d')
  })

  it('has none for a template of another shape', () => {
    expect(filtersUrl('https://tiles.test/{z}/{y}/{x}.mvt')).toBeUndefined()
    expect(filtersUrl('https://tiles.test/{z}/{x}/{y}.pbf/extra')).toBeUndefined()
  })

  it('splits the filters URL of a merged layer into one per key', () => {
    expect(keyFiltersUrls('/tiles/layers/filters?keys=a.b,c.d')).toEqual([
      { key: 'a.b', url: '/tiles/layer/a.b/filters' },
      { key: 'c.d', url: '/tiles/layer/c.d/filters' },
    ])
    expect(keyFiltersUrls('/tiles/layers/filters?keys=a.b%2Cc.d').map(({ key }) => key)).toEqual(['a.b', 'c.d'])
    expect(keyFiltersUrls('/tiles/layer/a.b/filters')).toEqual([])
    expect(keyFiltersUrls('/tiles/layers/filters?keys=%E0')).toEqual([])
  })
})

describe('the filter parameter', () => {
  it('writes values of a name as alternatives and names as clauses, sorted and without repeats', () => {
    expect(encodeLayerFilter({ origin: ['FAMAS', 'A22', 'A22'], active: ['true'], empty: [] })).toBe('active:true;origin:A22|FAMAS')
    expect(encodeLayerFilter({})).toBe('')
  })

  it('escapes the backslash and the three separators in a value', () => {
    expect(encodeLayerFilter({ origin: ['FAMAS:2', 'a|b', 'c;d', 'e\\f'] })).toBe('origin:FAMAS\\:2|a\\|b|c\\;d|e\\\\f')
  })

  const hostile = ['\\', '\\\\', '|', ';', ':', '\\:', ':\\', 'a\\|b', '||', ';;', '', ' ', '%3A', '%', 'ä€😀', 'x=y&z', '\\;:|\\']

  it('reads back every hostile value it writes', () => {
    for (const value of hostile) {
      const filter = { origin: [value], active: ['true'] }
      expect(decodeLayerFilter(encodeLayerFilter(filter)), JSON.stringify(value)).toEqual({ active: ['true'], origin: [value] })
    }
    const all = { origin: hostile }
    expect(decodeLayerFilter(encodeLayerFilter(all))).toEqual({ origin: [...new Set(hostile)].sort() })
  })

  it('survives percent-encoding into a tile URL and back', () => {
    const filter = { origin: hostile }
    const url = withLayerFilter('/tiles/layer/a/{z}/{x}/{y}.pbf?clusterradius=103', filter)
    expect(url).toMatch(/^\/tiles\/layer\/a\/\{z\}\/\{x\}\/\{y\}\.pbf\?clusterradius=103&filter=[^&#?]+$/)
    const text = new URLSearchParams(url.split('?')[1]).get('filter')!
    expect(decodeLayerFilter(text)).toEqual(decodeLayerFilter(encodeLayerFilter(filter)))
  })

  it('refuses what the server refuses: no name, a bad name, a name twice, a bad escape, a bare colon', () => {
    for (const text of ['true', ':true', 'a-b:1', 'origin:1;origin:2', 'origin:a\\b', 'origin:a\\', 'origin:a:b', 'origin:a\\\\:b']) {
      expect(decodeLayerFilter(text), text).toBeUndefined()
    }
    expect(decodeLayerFilter('')).toEqual({})
    expect(decodeLayerFilter('origin:')).toEqual({ origin: [''] })
  })

  it('refuses control characters', () => {
    for (const code of [0, 9, 10, 31, 127, 128, 159]) expect(decodeLayerFilter(`origin:a${String.fromCharCode(code)}b`), String(code)).toBeUndefined()
  })

  it('reads a name of __proto__ as a name, not as the prototype', () => {
    const filter = decodeLayerFilter('__proto__:x;constructor:y')!
    expect(Object.keys(filter)).toEqual(['__proto__', 'constructor'])
    expect(filter.__proto__).toEqual(['x'])
    expect(({} as Record<string, unknown>).x).toBeUndefined()
    expect(Object.getPrototypeOf(filter)).toBeNull()
  })

  it('refuses text past the server limits', () => {
    const clauses = Array.from({ length: layerFilterLimits.clauses + 1 }, (_, i) => `n${i}:1`).join(';')
    expect(decodeLayerFilter(clauses)).toBeUndefined()
    const values = `n:${Array.from({ length: layerFilterLimits.values + 1 }, (_, i) => i).join('|')}`
    expect(decodeLayerFilter(values)).toBeUndefined()
    expect(decodeLayerFilter(`n:${'x'.repeat(layerFilterLimits.length)}`)).toBeUndefined()
  })

  it('names the limit a filter breaks', () => {
    expect(layerFilterProblem({ a: ['1'] })).toBeUndefined()
    expect(layerFilterProblem(Object.fromEntries(Array.from({ length: 17 }, (_, i) => [`n${i}`, ['1']])))).toBe('clauses')
    expect(layerFilterProblem({ a: Array.from({ length: 101 }, (_, i) => String(i)) })).toBe('values')
    expect(layerFilterProblem({ a: ['x'.repeat(4092)] })).toBeUndefined()
    expect(layerFilterProblem({ a: ['x'.repeat(4093)] })).toBe('length')
  })

  it('measures the length as the tile URL carries it, percent-encoded', () => {
    const value = 'ä|'.repeat(400)
    expect(encodeLayerFilter({ a: [value] }).length).toBeLessThan(2000)
    expect(layerFilterProblem({ a: [value] })).toBe('length')
    expect(decodeLayerFilter(encodeLayerFilter({ a: [value] }))).toBeUndefined()
  })

  it('keeps only the names a layer declares', () => {
    expect(restrictLayerFilter({ active: ['true'], origin: ['A22'], source: [] }, ['origin', 'source'])).toEqual({ origin: ['A22'] })
  })

  it('keeps only true and false of a yes/no name, and drops the name with nothing left', () => {
    const declared = [
      { name: 'active', type: 'bool' as const },
      { name: 'origin', type: 'enum' as const },
    ]
    expect(restrictLayerFilter({ active: ['maybe', 'true'], origin: ['true', 'x'] }, declared)).toEqual({ active: ['true'], origin: ['true', 'x'] })
    expect(restrictLayerFilter({ active: ['maybe'] }, declared)).toEqual({})
  })

  it('replaces the filter of a template and leaves a template alone without one', () => {
    expect(withLayerFilter('/t/{z}/{x}/{y}.pbf?filter=old&keys=a', { active: ['true'] })).toBe('/t/{z}/{x}/{y}.pbf?keys=a&filter=active%3Atrue')
    expect(withLayerFilter('/t/{z}/{x}/{y}.pbf?filter=old', {})).toBe('/t/{z}/{x}/{y}.pbf')
    expect(withLayerFilter('/t/{z}/{x}/{y}.pbf', undefined)).toBe('/t/{z}/{x}/{y}.pbf')
  })

  it('writes one URL for one filter, whatever the order it was chosen in', () => {
    expect(withLayerFilter('/t/{z}/{x}/{y}.pbf', { origin: ['b', 'a'], active: ['true'] })).toBe(withLayerFilter('/t/{z}/{x}/{y}.pbf', { active: ['true'], origin: ['a', 'b'] }))
  })
})

describe('the filters response', () => {
  it('reads the documented shape and drops what does not fit it', () => {
    const body = {
      filters: [
        { name: 'active', type: 'bool', values: [{ value: 'true', count: 812 }, { value: 'yes', count: 1 }, { value: 'false', count: 40 }], other: 0 },
        { name: 'origin', type: 'enum', values: [{ value: 'A22', count: 610 }, { value: 7, count: 1 }, null], other: 3 },
        { name: 'bad name', type: 'enum', values: [], other: 0 },
        { name: 'kind', type: 'range', values: [], other: 0 },
        'nonsense',
      ],
    }
    expect(parseLayerFilters(body)).toEqual([
      { name: 'active', type: 'bool', values: [{ value: 'true', count: 812 }, { value: 'false', count: 40 }], other: 0 },
      { name: 'origin', type: 'enum', values: [{ value: 'A22', count: 610 }], other: 3 },
    ])
    expect(parseLayerFilters({ filters: [] })).toEqual([])
    expect(parseLayerFilters(null)).toEqual([])
  })

  it('keeps at most 200 values', () => {
    const values = Array.from({ length: 250 }, (_, i) => ({ value: `v${i}`, count: 1 }))
    expect(parseLayerFilters({ filters: [{ name: 'n', type: 'enum', values, other: 0 }] })[0]!.values).toHaveLength(200)
  })

  it('fetches a filters URL and fails on an error status', async () => {
    const ok = vi.fn(async () => new Response(JSON.stringify({ filters: [{ name: 'a', type: 'enum', values: [], other: 0 }] })))
    await expect(fetchLayerFilters('/f', ok)).resolves.toEqual([{ name: 'a', type: 'enum', values: [], other: 0 }])
    expect(ok).toHaveBeenCalledWith('/f', expect.objectContaining({ headers: { accept: 'application/json' } }))
    await expect(fetchLayerFilters('/f', async () => new Response('', { status: 404 }))).rejects.toThrow('404')
  })
})

describe('mergeLayerFilters', () => {
  it('adds the counts of a value up across layers, the most frequent first, in name order', () => {
    const merged = mergeLayerFilters([
      [{ name: 'origin', type: 'enum', values: [{ value: 'A22', count: 5 }, { value: 'B', count: 1 }], other: 2 }],
      [
        { name: 'active', type: 'bool', values: [{ value: 'true', count: 3 }], other: 0 },
        { name: 'origin', type: 'enum', values: [{ value: 'B', count: 9 }], other: 1 },
      ],
    ])
    expect(merged).toEqual([
      { name: 'active', type: 'bool', values: [{ value: 'true', count: 3 }], other: 0 },
      { name: 'origin', type: 'enum', values: [{ value: 'B', count: 10 }, { value: 'A22', count: 5 }], other: 3 },
    ])
  })

  it('is a bool only when every layer declares it so, and keeps 200 values with the rest in other', () => {
    const many = Array.from({ length: 150 }, (_, i) => ({ value: `v${i}`, count: 1 }))
    const merged = mergeLayerFilters([
      [{ name: 'n', type: 'bool', values: [], other: 0 }],
      [{ name: 'n', type: 'enum', values: many, other: 0 }],
      [{ name: 'n', type: 'enum', values: many.map(({ value }) => ({ value: `w${value}`, count: 1 })), other: 4 }],
    ])
    expect(merged[0]!.type).toBe('enum')
    expect(merged[0]!.values).toHaveLength(200)
    expect(merged[0]!.other).toBe(104)
  })
})

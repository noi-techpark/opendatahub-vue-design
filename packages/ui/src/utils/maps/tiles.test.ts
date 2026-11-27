// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { countOf, countsOf, isClusterFeature, isOversized, keysOf, labelOf, membersOf, recordIdOf, recordOf, withClustering } from './tiles'

describe('withClustering', () => {
  const url = 'https://t.test/{z}/{x}/{y}.pbf'
  it('adds radius and max zoom, the radius defaulting to the pin\'s diagonal', () => {
    expect(withClustering(url, {})).toBe(`${url}?clusterradius=103&clustermaxzoom=16`)
    expect(withClustering(`${url}?keys=a`, { radius: 80, maxZoom: 12 })).toBe(`${url}?keys=a&clusterradius=80&clustermaxzoom=12`)
  })
  it('lets the template win, and can switch clustering off', () => {
    expect(withClustering(`${url}?clusterradius=10`, { radius: 80 })).toBe(`${url}?clusterradius=10&clustermaxzoom=16`)
    expect(withClustering(url, false)).toBe(`${url}?enableclustering=false`)
  })
})

describe('records', () => {
  it('merges the JSON in data and drops the tile bookkeeping', () => {
    const record = recordOf({ id: 'x', count: 1, data: '{"title":"Castle","href":"https://e.test"}' })
    expect(record).toEqual({ id: 'x', title: 'Castle', href: 'https://e.test' })
  })
  it('takes a bare data string as the name', () => {
    expect(recordOf({ id: 'x', data: 'Kaiser Trail' })).toEqual({ id: 'x', name: 'Kaiser Trail' })
  })
  it('names a record by the label property, then title, name and id', () => {
    expect(labelOf({ id: '1', title: 'T', name: 'N', custom: 'C' }, 'custom')).toBe('C')
    expect(labelOf({ id: '1', name: 'N' })).toBe('N')
    expect(labelOf({ id: '7' })).toBe('7')
  })
  it('survives data that is not JSON', () => {
    expect(recordOf({ data: '{broken' })).toEqual({ name: '{broken' })
  })
  it('reads a record\'s own id from its data, a number as text, nothing for an absent or empty one', () => {
    expect(recordIdOf(recordOf({ id: 'ParkingStation/103', data: '{"rid":"103"}' }), 'rid')).toBe('103')
    expect(recordIdOf(recordOf({ id: 'p/1', data: '{"rid":7}' }), 'rid')).toBe('7')
    expect(recordIdOf(recordOf({ id: 'p/1', data: '{"rid":""}' }), 'rid')).toBeUndefined()
    expect(recordIdOf(recordOf({ id: 'p/1', data: 'Name' }), 'rid')).toBeUndefined()
  })
})

describe('clusters', () => {
  it('reads the members the server lists, in either encoding', () => {
    const list = [{ id: 'a', data: 'Museum' }, { id: 'b', data: '{"title":"Castle"}' }, { data: 'no id' }]
    expect(membersOf({ members: JSON.stringify(list) })).toEqual([{ id: 'a', label: 'Museum' }, { id: 'b', label: 'Castle' }])
    expect(membersOf({ members: list })).toHaveLength(2)
    expect(membersOf({ members: 'oops' })).toEqual([])
    expect(membersOf({})).toEqual([])
  })
  it('knows members by their record id when one is named, by their tile id where they have none', () => {
    const list = [{ id: 'ParkingStation/1', data: '{"rid":"1","title":"Garage"}' }, { id: 'x2', data: 'Kiosk' }]
    expect(membersOf({ members: list }, undefined, 'id', undefined, 'rid')).toEqual([{ id: '1', label: 'Garage' }, { id: 'x2', label: 'Kiosk' }])
    expect(membersOf({ members: list })[0]!.id).toBe('ParkingStation/1')
  })
  it('tells clusters and counts', () => {
    expect(isClusterFeature({ cluster: true })).toBe(true)
    expect(isClusterFeature({ count: 3 })).toBe(true)
    expect(isClusterFeature({ id: 'x' })).toBe(false)
    expect(countOf({ count: '12' })).toBe(12)
    expect(countOf({})).toBe(1)
  })
})

describe('a record built from a tile', () => {
  it('has no prototype and no __proto__, whatever the tile says', () => {
    const record = recordOf({ id: 'a', __proto__x: 1, data: '{"__proto__":{"polluted":true},"title":"T"}' } as Record<string, unknown>)
    expect(Object.getPrototypeOf(record)).toBeNull()
    expect(Object.keys(record)).toEqual(['id', '__proto__x', 'title'])
    expect(({} as Record<string, unknown>).polluted).toBeUndefined()
  })

  it('ignores a data attribute past the size limit instead of naming the place with it', () => {
    expect(recordOf({ id: 'a', data: 'x'.repeat(200_000) })).toEqual(expect.objectContaining({ id: 'a' }))
    expect(recordOf({ id: 'a', data: 'x'.repeat(200_000) }).name).toBeUndefined()
    expect(recordOf({ id: 'a', data: 'Castle' }).name).toBe('Castle')
    expect(isOversized('x'.repeat(100_001))).toBe(true)
    expect(isOversized('x')).toBe(false)
  })
})

describe('tile attributes of the multi-key endpoint', () => {
  it('uses the radius the component derived when the layer does not name one', () => {
    expect(withClustering('https://t.test/{z}', {}, 139)).toBe('https://t.test/{z}?clusterradius=139&clustermaxzoom=16')
    expect(withClustering('https://t.test/{z}', { radius: 60 }, 139)).toContain('clusterradius=60')
  })

  it('reads the counts per layer key, and refuses malformed, oversized and empty ones', () => {
    expect(countsOf({ counts: '{"a":4,"b":"3","c":0,"d":"x"}' })).toEqual({ a: 4, b: 3 })
    expect(countsOf({ counts: { a: 2 } })).toEqual({ a: 2 })
    expect(countsOf({ counts: '{broken' })).toBeUndefined()
    expect(countsOf({ counts: '[1,2]' })).toBeUndefined()
    expect(countsOf({ counts: '{"a":0}' })).toBeUndefined()
    expect(countsOf({ counts: `{"a":1,"pad":"${'x'.repeat(200_000)}"}` })).toBeUndefined()
    expect(countsOf({})).toBeUndefined()
  })

  it('does not let a key such as __proto__ reach a prototype', () => {
    const counts = countsOf({ counts: '{"__proto__":5,"a":1}' })!
    expect(Object.getPrototypeOf(counts)).toBeNull()
    expect(({} as Record<string, unknown>).polluted).toBeUndefined()
  })

  it('reads the keys of a feature or of a cluster, and maps the names another server uses', () => {
    expect(keysOf({ key: 'a,b' })).toEqual(['a', 'b'])
    expect(keysOf({})).toEqual([])
    const names = { cluster: 'is_cluster', count: 'n', members: 'm', counts: 'by_layer', key: 'layer' }
    expect(keysOf({ layer: 'x' }, names)).toEqual(['x'])
    expect(countOf({ n: 7 }, names)).toBe(7)
    expect(isClusterFeature({ is_cluster: true }, names)).toBe(true)
    expect(countsOf({ by_layer: '{"x":2}' }, names)).toEqual({ x: 2 })
    expect(membersOf({ m: JSON.stringify([{ id: 'a', data: 'A' }]) }, undefined, 'id', names)).toEqual([{ id: 'a', label: 'A' }])
  })

  it('leaves the multi-key bookkeeping out of a record\'s properties', () => {
    expect(recordOf({ id: 'a', key: 'x', counts: '{}', data: '{"title":"T"}' })).toEqual({ id: 'a', title: 'T' })
  })
})

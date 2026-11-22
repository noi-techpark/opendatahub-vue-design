// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { countOf, isClusterFeature, labelOf, membersOf, recordOf, withClustering } from './tiles'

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
})

describe('clusters', () => {
  it('reads the members the server lists, in either encoding', () => {
    const list = [{ id: 'a', data: 'Museum' }, { id: 'b', data: '{"title":"Castle"}' }, { data: 'no id' }]
    expect(membersOf({ members: JSON.stringify(list) })).toEqual([{ id: 'a', label: 'Museum' }, { id: 'b', label: 'Castle' }])
    expect(membersOf({ members: list })).toHaveLength(2)
    expect(membersOf({ members: 'oops' })).toEqual([])
    expect(membersOf({})).toEqual([])
  })
  it('tells clusters and counts', () => {
    expect(isClusterFeature({ cluster: true })).toBe(true)
    expect(isClusterFeature({ count: 3 })).toBe(true)
    expect(isClusterFeature({ id: 'x' })).toBe(false)
    expect(countOf({ count: '12' })).toBe(12)
    expect(countOf({})).toBe(1)
  })
})

// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import type { MapLayerFeature } from './contract'
import { groupByCoordinate, groupByParentId, groupByProperty, resolveGroups } from './grouping'

const point = (id: string, lng: number, lat: number, extra: Partial<MapLayerFeature> = {}): MapLayerFeature => ({
  layerId: 'parking',
  id,
  title: id,
  properties: {},
  geometry: { type: 'Point', coordinates: [lng, lat] },
  ...extra,
})

// Fixture of TS-05: two stations of one parent at the same coordinate, and a lone station.
const stations = [
  point('607440_0', 11.6505, 46.7137, { properties: { parent: '607440' } }),
  point('607440_1', 11.6505, 46.7137, { properties: { parent: '607440' } }),
  point('607440', 11.6505, 46.7137),
  point('105', 11.3573, 46.4982, { properties: { parent: '105_facility' } }),
]

describe('grouping helpers', () => {
  it('groups nothing by default', () => {
    expect(resolveGroups(stations)).toEqual([])
  })

  it('groups by coordinate, only where places share one', () => {
    const groups = groupByCoordinate(stations)
    expect(groups).toHaveLength(1)
    expect(groups[0]!.children.sort()).toEqual(['607440', '607440_0', '607440_1'])
  })

  it('groups by a property naming the parent, with the parent when it is a feature', () => {
    const groups = groupByProperty(stations, 'parent')
    expect(groups.find((g) => g.id === '607440')).toMatchObject({ parent: '607440', children: ['607440_0', '607440_1'] })
    expect(groups.find((g) => g.id === '105_facility')).toMatchObject({ parent: undefined, children: ['105'] })
  })

  it('groups by parentId and merges it with a grouping function', () => {
    const list = [point('a', 1, 1), point('b', 1, 2, { parentId: 'a' }), point('c', 1, 3, { parentId: 'a' })]
    expect(groupByParentId(list)).toEqual([{ id: 'a', parent: 'a', children: ['b', 'c'] }])
    const merged = resolveGroups(list, () => [{ id: 'a', children: ['c', 'x'] }, { id: 'z', children: [] }])
    expect(merged).toEqual([{ id: 'a', parent: 'a', children: ['b', 'c', 'x'] }])
  })
})

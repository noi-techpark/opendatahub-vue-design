// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { collectionsOf, fold, matchFeatures, sceneFeatures, unionBbox } from './features'
import type { MapFeature } from '../../components/maps/MapView/MapView.vue'

const list: MapFeature[] = [
  { id: 'p', lng: 11, lat: 46, label: 'Café Zentral', kind: 'cafe', initial: 'C' },
  { id: 'l', label: 'Trail', kind: 'trail', geometry: { type: 'LineString', coordinates: [[10, 45], [12, 47]] } },
  { id: 'm', label: 'Zones', geometry: { type: 'MultiPolygon', coordinates: [[[[1, 1], [2, 1], [2, 2], [1, 1]]], [[[5, 5], [6, 5], [6, 6], [5, 5]]]] } },
]

const look = { pin: (kind: string) => `pin ${kind}`, shape: (kind: string) => `shape ${kind}`, initial: () => undefined }

describe('features', () => {
  const features = sceneFeatures(list)

  it('computes the position and extent of points and of shapes of any depth', () => {
    expect(features.map((f) => f.position)).toEqual([[11, 46], [11, 46], [3.5, 3.5]])
    expect(features[2]!.bbox).toEqual([1, 1, 6, 6])
    expect(unionBbox(features)).toEqual([1, 1, 12, 47])
  })

  it('splits points from shapes and keeps the properties minimal', () => {
    const { points, shapes } = collectionsOf(features, look)
    expect(points.features).toHaveLength(1)
    expect(points.features[0]!.properties).toMatchObject({ id: 'p', kind: 'cafe', initial: 'C', color: 'pin cafe' })
    expect(Object.keys(points.features[0]!.properties!).sort()).toEqual(['color', 'id', 'initial', 'kind'])
    expect(shapes.features.map((f) => f.geometry.type)).toEqual(['LineString', 'MultiPolygon'])
    expect(shapes.features[0]!.properties).toHaveProperty('color', 'shape trail')
    expect(shapes.features[1]!.properties).toEqual({ id: 'm' })
  })

  it('searches without regard to case or accents, starts first', () => {
    expect(fold('Café ÀÉ')).toBe('cafe ae')
    const found = matchFeatures(sceneFeatures([...list, { id: 'q', lng: 0, lat: 0, label: 'Grand café' }]), 'CAFE', 10)
    expect(found.items.map((f) => f.id)).toEqual(['p', 'q'])
    expect(matchFeatures(features, 'zone', 1)).toMatchObject({ total: 1 })
    expect(matchFeatures(features, 'nothing', 5).items).toEqual([])
  })

  it('takes the letter of a kind for points that have none', () => {
    const { points } = collectionsOf(sceneFeatures([{ id: 'q', lng: 0, lat: 0, label: 'Q', kind: 'bike' }]), { ...look, initial: () => 'B' })
    expect(points.features[0]!.properties).toMatchObject({ initial: 'B' })
  })
})

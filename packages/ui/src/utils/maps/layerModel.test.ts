// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it, vi } from 'vitest'
import type { MapFeatureInput, MapLayerSpec, MapLiveSource } from './contract'
import { allLayers, leafLayers } from './contract'
import { compileLayers, compileLegacy } from './layerModel'

vi.mock('maplibre-gl', async () => await import('./maplibre.fake'))

const place = (id: string, lng = 11, lat = 46): MapFeatureInput => ({ id, title: `Place ${id}`, geometry: { type: 'Point', coordinates: [lng, lat] }, properties: { id } })
const line: MapFeatureInput = { id: 'route', title: 'Route', geometry: { type: 'LineString', coordinates: [[11, 46], [12, 47]] } }

const sample: MapLayerSpec[] = [
  { id: 'accommodation', title: 'Accommodation', source: { type: 'features', features: [place('a1'), place('a2')] }, meta: { distribution: 'accommodation.accommodations' } },
  {
    id: 'sta',
    title: 'Public transport',
    source: { type: 'tiles', url: 'https://t/{z}/{x}/{y}.pbf', layers: ['stops', 'shapes'] },
    children: [
      { id: 'sta.gtfs', title: 'GTFS', color: 'map-kind-2' },
      { id: 'sta.netex', title: 'NeTEx' },
    ],
  },
  { id: 'vehicles', title: 'Vehicles', kind: 'live-kind', initial: 'V', source: { type: 'live', features: [place('v1')] } },
]

describe('layer tree', () => {
  it('lists every layer and the ones that draw something', () => {
    expect(allLayers(sample).map((layer) => layer.id)).toEqual(['accommodation', 'sta', 'sta.gtfs', 'sta.netex', 'vehicles'])
    expect(leafLayers(sample).map((layer) => layer.id)).toEqual(['accommodation', 'sta', 'vehicles'])
  })
})

describe('compileLayers', () => {
  it('prefixes feature ids by their layer and keeps the record id, the layer and the page\'s meta reachable', () => {
    const compiled = compileLayers(sample, undefined, undefined)
    expect(compiled.features.map((feature) => [feature.id, feature.recordId, feature.layerId])).toEqual([
      ['accommodation:a1', 'a1', 'accommodation'],
      ['accommodation:a2', 'a2', 'accommodation'],
    ])
    expect(compiled.live[0]!.features[0]!.id).toBe('vehicles:v1')
    expect(compiled.specs.get('accommodation')!.meta).toEqual({ distribution: 'accommodation.accommodations' })
  })

  it('passes the callout marker of a live layer on with its zoom, 12 by default, and nothing for the default marker', () => {
    const at = (source: Partial<MapLiveSource>) => compileLayers([{ id: 'v', title: 'V', source: { type: 'live', features: [place('v1')], ...source } }], undefined, undefined).live[0]!
    expect(at({ marker: 'callout' }).callout).toEqual({ minZoom: 12 })
    expect(at({ marker: 'callout', calloutMinZoom: 14 }).callout).toEqual({ minZoom: 14 })
    expect(at({}).callout).toBeUndefined()
    expect(at({ marker: 'dot', calloutMinZoom: 14 }).callout).toBeUndefined()
  })

  it('takes colour, letter and name per kind from the layers, over the page\'s kinds', () => {
    const compiled = compileLayers(sample, undefined, { accommodation: { color: 'map-kind-5', label: 'Beds' }, 'sta.gtfs': { color: 'x' } })
    expect(compiled.kinds.accommodation).toEqual({ color: 'map-kind-5', label: 'Beds', initial: 'A' })
    expect(compiled.kinds['sta.gtfs']).toMatchObject({ color: 'map-kind-2', initial: 'G' })
    expect(compiled.kinds['live-kind']).toMatchObject({ initial: 'V' })
  })

  it('turns layers off through `visible`, and a tile layer\'s children off one by one', () => {
    const none = compileLayers(sample, ['vehicles'], undefined)
    expect(none.features).toEqual([])
    expect(none.tiles).toEqual([])
    expect(none.layers.map((layer) => layer.id)).toEqual(['vehicles'])
    const one = compileLayers(sample, ['sta', 'sta.gtfs'], undefined)
    expect(one.tiles[0]!.keys).toEqual([{ id: 'sta.gtfs', kind: 'sta.gtfs', hidden: false }, { id: 'sta.netex', kind: 'sta.netex', hidden: true }])
    expect(one.layers.map((layer) => layer.id)).toEqual(['sta.gtfs'])
    expect(compileLayers(sample, ['sta'], undefined).tiles).toEqual([])
  })

  it('does not ask a tile layer to cluster unless it says the server does', () => {
    const tiled = (serverClustering?: boolean): MapLayerSpec[] => [{ id: 't', title: 'T', source: { type: 'tiles', url: 'u', layers: ['p'], serverClustering } }]
    expect(compileLayers(tiled(), undefined, undefined).tiles[0]!.sendClustering).toBe(false)
    expect(compileLayers(tiled(true), undefined, undefined).tiles[0]!.sendClustering).toBe(true)
  })

  it('does not convert the features of a layer again when another layer changes', () => {
    const features = [place('a1')]
    const live = [place('v1')]
    const specs = (liveFeatures: MapFeatureInput[]): MapLayerSpec[] => [
      { id: 'a', title: 'A', source: { type: 'features', features } },
      { id: 'v', title: 'V', source: { type: 'live', features: liveFeatures } },
    ]
    const first = compileLayers(specs(live), undefined, undefined)
    const second = compileLayers(specs([place('v1', 11.1)]), undefined, undefined)
    expect(second.features[0]).toBe(first.features[0])
    expect(second.live[0]!.features[0]).not.toBe(first.live[0]!.features[0])
  })

  it('splits shapes from points and keeps their geometry', () => {
    const compiled = compileLayers([{ id: 'r', title: 'Routes', source: { type: 'features', features: [place('p'), line] } }], undefined, undefined)
    expect(compiled.features.map((feature) => feature.isShape)).toEqual([false, true])
  })
})

describe('compileLegacy', () => {
  it('makes one implicit layer per kind and one per tile source, and keeps ids as they are', () => {
    const compiled = compileLegacy(
      [{ id: 'a', lng: 1, lat: 2, label: 'A', kind: 'parking', initial: 'P' }, { id: 'b', lng: 1, lat: 2, label: 'B', kind: 'sensors' }],
      [],
      [{ url: 'u', layers: ['x'], kind: 'poi', initial: 'T' }],
      undefined,
    )
    expect(compiled.features.map((feature) => feature.id)).toEqual(['a', 'b'])
    expect(compiled.layers.map((layer) => layer.id)).toEqual(['parking', 'sensors', 'poi'])
    expect(compiled.tiles[0]).toMatchObject({ id: 'mapview-tiles-0', layerId: 'poi', sendClustering: true })
  })
})

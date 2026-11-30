// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { activeFilter, anchors, iconImage, layerIds, lineFilter, liveAnchorOf, liveLayerSpecs, pinFilter, pinLayer, polygonFilter, shapeLayers } from './layers'
import type { LayerContext, LiveContext } from './layers'

const palette = { ink: 'ink', neutral: 'neutral', dimmed: 'dimmed', focus: 'focus' }
const client: LayerContext = { source: 's', idProperty: 'id', palette }
const tile: LayerContext = { source: 't', sourceLayer: 'pois', idProperty: 'key', palette, look: { color: 'red', shape: 'dark red', initial: 'A', kind: 'poi' } }

describe('layers', () => {
  it('names the layers after source and source layer', () => {
    expect(layerIds(client).pins).toBe('s|pins')
    expect(layerIds(tile).line).toBe('t|pois|line')
  })

  it('reads colour, letter and greying from the feature on client data', () => {
    const json = JSON.stringify(iconImage({ ...client, activeKind: 'x' }, 'normal'))
    expect(json).toContain('"color"')
    expect(json).toContain('"initial"')
    expect(json).toContain('"dimmed"')
    expect(json).toContain('"x"')
  })

  it('bakes the look of a tile source into the image name, grey once another kind is active', () => {
    expect(iconImage(tile, 'normal')).toEqual(['concat', 'pin|', ['case', false, 'dim', 'normal'], '|', 'red', '|', 'A', '|', ['case', expect.anything(), expect.anything(), '1']])
    expect((iconImage({ ...tile, activeKind: 'other' }, 'normal') as unknown[])[2]).toEqual(['case', true, 'dim', 'normal'])
    expect((iconImage(tile, 'active') as unknown[])[2]).toBe('active')
  })

  it('draws the count into the image, so a pin on top covers the count of one beneath, and keeps no text layer', () => {
    const layer = pinLayer(client)
    expect(layer.layout!['text-field' as never]).toBeUndefined()
    expect(JSON.stringify(layer.layout!['icon-image' as never])).toContain('point_count')
    expect(layer.layout!['icon-allow-overlap' as never]).toBe(true)
    expect(layer.layout!['icon-anchor' as never]).toBe('bottom')
    expect(layer.layout!['icon-offset' as never]).toEqual([0, 8])
  })

  it('selects the active pin by id, and nothing without one', () => {
    expect(JSON.stringify(activeFilter(client, 'a'))).toContain('"a"')
    expect(activeFilter(client, undefined)).toEqual(['==', ['geometry-type'], 'None'])
  })

  it('draws shapes with feature state for selection and focus', () => {
    const layers = shapeLayers(client)
    expect(layers.map((l) => l.type)).toEqual(['fill', 'line', 'line'])
    expect(JSON.stringify(layers[2]!.paint)).toContain('"selected"')
    expect(JSON.stringify(layers[2]!.paint)).toContain('"focused"')
  })

  it('draws as selected the pin with one id, or every pin of a list of ids, and none for an empty list', () => {
    expect(activeFilter(tile, 'a')).toEqual(['all', expect.anything(), ['has', 'key'], ['==', ['to-string', ['get', 'key']], 'a']])
    expect(activeFilter(tile, ['a/0', 'a/1'])).toEqual(['all', expect.anything(), ['has', 'key'], ['in', ['to-string', ['get', 'key']], ['literal', ['a/0', 'a/1']]]])
    expect(activeFilter(tile, [])).toEqual(['==', ['geometry-type'], 'None'])
  })

  // MAP-200: a route shape of a GTFS tile carries no count, but a source that sent one on a line must
  // still never get a cluster pin: pins read points only, shapes read neither `cluster` nor `count`.
  describe('lines and areas never cluster', () => {
    const points = ['in', ['geometry-type'], ['literal', ['Point', 'MultiPoint']]]

    it.each([
      ['a client source', client],
      ['a tile source', tile],
    ])('draws pins of %s for points only, clusters included', (_name, context) => {
      expect(pinFilter(context)).toEqual(points)
      expect((pinLayer(context) as { filter?: unknown }).filter).toEqual(points)
      expect(activeFilter(context, 'a')).toEqual(expect.arrayContaining([points]))
    })

    it('reads the cluster flag and the count only on points', () => {
      const image = iconImage(tile, 'normal') as unknown[]
      const countCase = image[image.length - 1] as unknown[]
      expect(countCase[0]).toBe('case')
      expect(countCase[1]).toEqual(['all', points, expect.anything()])
    })

    it('draws lines and areas from their own layers, which know nothing of clusters', () => {
      expect(lineFilter(tile)).toEqual(['in', ['geometry-type'], ['literal', ['LineString', 'MultiLineString']]])
      expect(polygonFilter(tile)).toEqual(['in', ['geometry-type'], ['literal', ['Polygon', 'MultiPolygon']]])
      for (const layer of shapeLayers(tile)) expect(JSON.stringify(layer)).not.toMatch(/cluster|count|point_count/)
    })
  })

  describe('live callouts', () => {
    const live: LiveContext = { id: 'l', source: 'l', color: 'red', initial: 'V', palette, clustered: false }
    const byId = (specs: ReturnType<typeof liveLayerSpecs>) => Object.fromEntries(specs.map((spec) => [spec.id, spec as unknown as { minzoom?: number; filter: unknown; layout: Record<string, unknown>; paint?: Record<string, unknown> }]))

    it('puts the pill under the pins, an invisible obstacle per dot between them, and the dot on top, with no bearing arrow', () => {
      const specs = liveLayerSpecs({ ...live, callout: { minZoom: 12 } })
      expect(specs.map((spec) => [spec.id, liveAnchorOf(spec.id)])).toEqual([
        ['l|callout', anchors.obstacles],
        ['l|obstacle', anchors.pins],
        ['l|dot', anchors.focus],
      ])
    })

    it('always draws a dot, which never drops a pin, while its obstacle keeps a shrunk box for the pills to avoid', () => {
      const specs = byId(liveLayerSpecs({ ...live, callout: { minZoom: 12 } }))
      const dot = specs['l|dot']!
      expect(dot.layout).toMatchObject({ 'icon-allow-overlap': true, 'icon-ignore-placement': true })
      expect(dot.minzoom).toBeUndefined()
      expect(JSON.stringify(dot.layout['icon-image'])).toContain('"cdot|"')
      expect(dot.layout['text-field']).toBeUndefined()
      const obstacle = specs['l|obstacle']!
      expect(obstacle.layout).toMatchObject({ 'icon-image': dot.layout['icon-image'], 'icon-allow-overlap': true, 'icon-ignore-placement': false, 'icon-padding': [-2, -2, -2, -2] })
      expect(obstacle.paint).toEqual({ 'icon-opacity': 0 })
    })

    it('draws a pill only from the callout zoom and only for a feature with a label, dropping it when it finds no room', () => {
      const pill = byId(liveLayerSpecs({ ...live, callout: { minZoom: 14 } }))['l|callout']!
      expect(pill.minzoom).toBe(14)
      expect(pill.filter).toEqual(['all', ['!', ['has', 'point_count']], ['!=', ['coalesce', ['get', 'label'], ''], '']])
      expect(pill.layout).toMatchObject({ 'icon-allow-overlap': false, 'icon-ignore-placement': false, 'text-allow-overlap': false, 'text-field': ['coalesce', ['get', 'label'], ''] })
      expect(pill.layout['text-optional']).toBeUndefined()
    })

    it('leaves the tail out of the pill\'s box and hangs the tail\'s tip on the dot', () => {
      const pill = byId(liveLayerSpecs({ ...live, callout: { minZoom: 12 } }))['l|callout']!
      expect(pill.layout).toMatchObject({ 'icon-padding': [0, 0, -9, 0], 'icon-text-fit': 'both', 'text-anchor': 'bottom', 'text-offset': [0, -0.92], 'text-font': ['Noto Sans Bold'] })
      expect(pill.paint).toEqual({ 'text-color': 'ink' })
    })

    it('names the images by the dimmed state and the feature\'s colour over the layer\'s', () => {
      const specs = byId(liveLayerSpecs({ ...live, callout: { minZoom: 12 } }))
      const image = JSON.stringify(specs['l|callout']!.layout['icon-image'])
      expect(image).toContain('"callout|"')
      expect(image).toContain('"stale"')
      expect(image).toContain('["coalesce",["get","color"],"red"]')
    })

    it('keeps the cluster pins above 300 features, with an obstacle under the pins', () => {
      const specs = liveLayerSpecs({ ...live, clustered: true, callout: { minZoom: 12 } })
      expect(specs.map((spec) => [spec.id, liveAnchorOf(spec.id)])).toEqual([
        ['l|callout', anchors.obstacles],
        ['l|obstacle', anchors.pins],
        ['l|dot', anchors.focus],
        ['l|cluster', anchors.focus],
        ['l|cluster-obstacle', anchors.pins],
      ])
      expect(liveLayerSpecs({ ...live, clustered: true }).map((spec) => spec.id)).toEqual(['l|arrow', 'l|dot', 'l|cluster'])
    })

    it('lets pins claim their place in the collision index only beside a callout layer, still always drawn', () => {
      expect(pinLayer(client).layout).toMatchObject({ 'icon-allow-overlap': true, 'icon-ignore-placement': true })
      expect(pinLayer({ ...client, claimsPlace: true }).layout).toMatchObject({ 'icon-allow-overlap': true, 'icon-ignore-placement': false })
      expect(pinLayer({ ...client, claimsPlace: true, hideOverlap: true }).layout).toMatchObject({ 'icon-allow-overlap': false, 'icon-ignore-placement': false })
    })

    it('draws the ringed discs with arrows and labels beside them without the option', () => {
      const specs = byId(liveLayerSpecs(live))
      expect(Object.keys(specs)).toEqual(['l|arrow', 'l|dot'])
      expect(specs['l|dot']!.layout).toMatchObject({ 'icon-ignore-placement': true, 'text-anchor': 'left', 'text-optional': true })
    })
  })
})

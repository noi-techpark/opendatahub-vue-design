// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { activeFilter, iconImage, layerIds, pinLayer, shapeLayers } from './layers'
import type { LayerContext } from './layers'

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
})

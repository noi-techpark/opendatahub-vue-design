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
    expect(iconImage(tile, 'normal')).toEqual(['concat', 'pin|', ['case', false, 'dim', 'normal'], '|', 'red', '|', 'A', '|', ['case', expect.anything(), '', '1']])
    expect((iconImage({ ...tile, activeKind: 'other' }, 'normal') as unknown[])[2]).toEqual(['case', true, 'dim', 'normal'])
    expect((iconImage(tile, 'active') as unknown[])[2]).toBe('active')
  })

  it('writes the count of a cluster from the abbreviated count where the client supplies it, and leaves a single place to its image', () => {
    const layer = pinLayer(client)
    const field = JSON.stringify(layer.layout!['text-field' as never])
    expect(field).toContain('point_count_abbreviated')
    expect(field.endsWith(',""]')).toBe(true)
    expect(layer.layout!['icon-allow-overlap' as never]).toBe(true)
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
})

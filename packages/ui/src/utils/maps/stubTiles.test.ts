// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// The stories' stand-in has to be a real tile, or a story proves nothing in a browser.
import { VectorTile } from '@mapbox/vector-tile'
import { PbfReader } from 'pbf'
import { describe, expect, it } from 'vitest'
import { stubTile } from './stubTiles.fake'

const read = (url: string) => {
  const layer = new VectorTile(new PbfReader(stubTile(url))).layers.points!
  return Array.from({ length: layer.length }, (_, i) => layer.feature(i))
}

describe('stub tiles', () => {
  it('encodes nine points with their properties as a vector tile', () => {
    const features = read('stub://tiles/layer/parking/8/136/90.pbf')
    expect(features).toHaveLength(9)
    expect(features[0]!.properties).toEqual({ id: '8-136-90-0', data: 'Station 8/136/90 0', active: false, origin: 'A22' })
    expect(features[0]!.type).toBe(1)
    expect(features[4]!.loadGeometry()[0]![0]).toMatchObject({ x: 2048, y: 2048 })
  })

  it('gives two neighbouring features one record id in their data when asked for records', () => {
    const records = read('stub://tiles/layer/parking/8/136/90.pbf?records').map((feature) => JSON.parse(String(feature.properties.data)) as { record: string })
    expect(records.map((record) => record.record)).toEqual(['R8-136-90-0', 'R8-136-90-0', 'R8-136-90-1', 'R8-136-90-1', 'R8-136-90-2', 'R8-136-90-2', 'R8-136-90-3', 'R8-136-90-3', 'R8-136-90-4'])
  })

  it('keeps what the filter parameter lets through, as geo-api does', () => {
    const features = read('stub://tiles/layer/parking/8/136/90.pbf?filter=active%3Atrue%3Borigin%3AFAMAS')
    expect(features.map((feature) => feature.properties)).toEqual([expect.objectContaining({ active: true, origin: 'FAMAS' }), expect.objectContaining({ active: true, origin: 'FAMAS' }), expect.objectContaining({ active: true, origin: 'FAMAS' })])
  })
})

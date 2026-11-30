// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { layersPhrase, zoomNotice } from './zoomNotice'

const more = (count: number) => `${count} more`

describe('zoomNotice', () => {
  const titles: Record<string, string> = { a: 'Routes', b: 'Stops', c: 'Routes', d: 'Stops' }
  const tiles = [
    { layerId: 'a', minzoom: 11 },
    { layerId: 'b', minzoom: 9 },
    { layerId: 'c', minzoom: 12 },
    { layerId: 'd' },
  ]

  it('names the layers below their minzoom once each and goes to the lowest minzoom among them', () => {
    expect(zoomNotice(tiles, 5, (id) => titles[id]!)).toEqual({ titles: ['Routes', 'Stops'], minzoom: 9 })
  })

  it('leaves out the layers that already draw', () => {
    expect(zoomNotice(tiles, 10, (id) => titles[id]!)).toEqual({ titles: ['Routes'], minzoom: 11 })
  })

  it('has nothing to say when every layer draws', () => {
    expect(zoomNotice(tiles, 12, (id) => titles[id]!)).toBeUndefined()
    expect(zoomNotice([], 0, (id) => id)).toBeUndefined()
  })
})

describe('layersPhrase', () => {
  it.each([
    ['en', ['Routes'], 'Routes'],
    ['en', ['Routes', 'Stops'], 'Routes and Stops'],
    ['en', ['Routes', 'Stops', 'Bikes'], 'Routes, Stops, and Bikes'],
    ['en', ['Routes', 'Stops', 'Bikes', 'Parking'], 'Routes, Stops, and 2 more'],
    ['en', ['A', 'B', 'C', 'D', 'E', 'F'], 'A, B, and 4 more'],
    ['it', ['Linee', 'Fermate'], 'Linee e Fermate'],
    ['de', ['Linien', 'Haltestellen', 'Parkplätze'], 'Linien, Haltestellen und Parkplätze'],
  ])('joins in %s: %j', (locale, titles, expected) => {
    expect(layersPhrase(titles, locale, more)).toBe(expected)
  })
})

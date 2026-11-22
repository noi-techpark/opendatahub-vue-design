// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { bboxOfGeometry, bboxToPolygon, inPolygon, withinArea } from './geo'
import { tokenHex } from './colors'

const square = bboxToPolygon([11, 46, 12, 47])

describe('geo', () => {
  it('turns a bbox into a closed rectangle and back', () => {
    expect(square.coordinates[0]).toHaveLength(5)
    expect(bboxOfGeometry(square)).toEqual([11, 46, 12, 47])
  })

  it('tells inside from outside, with holes', () => {
    expect(inPolygon([11.5, 46.5], square)).toBe(true)
    expect(inPolygon([12.5, 46.5], square)).toBe(false)
    const holed = { ...square, coordinates: [...square.coordinates, [[11.4, 46.4], [11.6, 46.4], [11.6, 46.6], [11.4, 46.6], [11.4, 46.4]] as [number, number][]] }
    expect(inPolygon([11.5, 46.5], holed)).toBe(false)
  })

  it('keeps the items inside a polygon only', () => {
    const items = [{ id: 'in', lng: 11.5, lat: 46.5 }, { id: 'out', lng: 9, lat: 46.5 }]
    expect(withinArea(items, square).map((i) => i.id)).toEqual(['in'])
    const triangle = { type: 'Polygon' as const, coordinates: [[[11, 46], [12, 46], [12, 47], [11, 46]] as [number, number][]] }
    expect(withinArea([{ id: 'above', lng: 11.2, lat: 46.8 }, { id: 'below', lng: 11.8, lat: 46.2 }], triangle).map((i) => i.id)).toEqual(['below'])
  })
})

describe('colours', () => {
  it('reads a token as hex from the element it applies to', () => {
    const element = document.createElement('div')
    element.style.setProperty('--color-accent', '80 116 47')
    document.body.appendChild(element)
    expect(tokenHex('accent', element)).toBe('#50742f')
    element.remove()
  })

  it('falls back to black without the token', () => {
    expect(tokenHex('does-not-exist')).toBe('#000000')
  })
})

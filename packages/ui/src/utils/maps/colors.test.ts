// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { contrastRatio, holdsOnBothBasemaps, parseColor } from './colors'

describe('parseColor', () => {
  it('reads hex and rgb, and nothing else', () => {
    expect(parseColor('#fff')).toEqual([255, 255, 255])
    expect(parseColor('#336699')).toEqual([51, 102, 153])
    expect(parseColor('rgb(1, 2, 3)')).toEqual([1, 2, 3])
    expect(parseColor('hsl(10, 50%, 50%)')).toBeUndefined()
    expect(parseColor('red')).toBeUndefined()
  })
})

describe('line colour contrast (MAP-102, MAP-105)', () => {
  it('measures black on white as 21 to 1', () => {
    expect(contrastRatio([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 0)
  })

  it('accepts a route colour that reads at 3:1 on a light and on a dark basemap', () => {
    expect(holdsOnBothBasemaps('#cc3300')).toBe(true)
    expect(holdsOnBothBasemaps('#2a7fb0')).toBe(true)
  })

  it('refuses one that fails on either, and one it cannot read', () => {
    expect(holdsOnBothBasemaps('#ffff99')).toBe(false)
    expect(holdsOnBothBasemaps('#001133')).toBe(false)
    expect(holdsOnBothBasemaps('chartreuse')).toBe(false)
  })
})

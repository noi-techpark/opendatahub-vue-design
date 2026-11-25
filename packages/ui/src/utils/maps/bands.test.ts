// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { abbreviate, bandGeometry, bandRows, bandText, bandedRadius, bandsFor, bandsLabel, tallestPin } from './bands'
import type { BandEntry } from './bands'

const entry = (letter: string, count: number): BandEntry => ({ letter, color: `c${letter}`, count })

describe('banded pin geometry (TS-21)', () => {
  it('keeps today\'s 69 x 76 pin for two layers and grows only in height from three', () => {
    expect([2, 3, 4, 5, 6, 8].map((layers) => tallestPin(layers))).toEqual([76, 81.5, 94.5, 107.5, 107.5, 107.5])
    expect(bandGeometry(2)).toMatchObject({ extra: 0, band: 16.75, font: 11 })
    expect(bandGeometry(3)).toMatchObject({ extra: 5.5, band: 13, font: 10 })
  })

  it('derives the cluster radius from the tallest pin with a margin of 1.3: 103, 133, 139, 152, 166', () => {
    expect([1, 2, 3, 4, 5, 8].map((layers) => bandedRadius(layers))).toEqual([103, 133, 139, 152, 166, 166])
  })

  it('follows maxBands and the margin', () => {
    expect(bandsFor(7, 6)).toBe(7)
    expect(tallestPin(8, { maxBands: 6 })).toBe(133.5)
    expect(bandedRadius(8, { maxBands: 6 })).toBe(195)
    expect(bandedRadius(3, { radiusMargin: 1 })).toBe(Math.round(Math.hypot(69, 81.5)))
    expect(tallestPin(3, { bandHeight: 16 })).toBeGreaterThan(81.5)
  })

  it('draws every band at least 13 units tall once the pin has grown', () => {
    for (const bands of [3, 4, 5, 7]) expect(bandGeometry(bands).band).toBeGreaterThanOrEqual(13)
  })
})

describe('band rows', () => {
  it('runs the "+N" band on top, then the smallest count up to the largest', () => {
    const rows = bandRows([entry('A', 207), entry('P', 55), entry('B', 36), entry('T', 12), entry('H', 3), entry('S', 1)], 4)
    expect(rows.map(bandText)).toEqual(['+2', 'T 12', 'B 36', 'P 55', 'A 207'])
  })

  it('drops layers without places and keeps the layers\' order on ties', () => {
    expect(bandRows([entry('A', 5), entry('P', 0), entry('B', 5)]).map(bandText)).toEqual(['A 5', 'B 5'])
  })

  it('abbreviates above 9,999 and keeps the full count in the label', () => {
    expect([999, 9999, 10000, 12400, 999499, 999500, 999999, 1_400_000].map(abbreviate)).toEqual(['999', '9999', '10k', '12k', '999k', '1M', '1M', '1.4M'])
    expect(bandsLabel([entry('A', 12400), entry('P', 5)], (e) => `Layer ${e.letter}`)).toBe('Layer A 12400, Layer P 5')
  })
})

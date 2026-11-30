// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it, vi } from 'vitest'
import { bandsLabel } from './bands'
import { drawSymbol, glyphName, mapSymbolPaths, symbolGlyph, symbolOf } from './symbols'
import type { MapSymbol } from './symbols'

describe('symbol glyphs', () => {
  it.each(Object.keys(mapSymbolPaths) as MapSymbol[])('reads %s back from its glyph', (symbol) => {
    expect(symbolOf(symbolGlyph(symbol))).toBe(symbol)
  })

  it('takes a letter, an empty text and an unknown name for no symbol, so a page\'s own text never turns into one', () => {
    expect(symbolOf('P')).toBeUndefined()
    expect(symbolOf('')).toBeUndefined()
    expect(symbolOf('stop')).toBeUndefined()
    expect(symbolOf('nonsense')).toBeUndefined()
  })

  it('names a symbol by its name for a reader, and a letter by itself', () => {
    expect(glyphName(symbolGlyph('stop'))).toBe('stop')
    expect(glyphName('P')).toBe('P')
    expect(bandsLabel([{ letter: symbolGlyph('stop'), color: '', count: 4 }, { letter: 'P', color: '', count: 9 }])).toBe('P 9, stop 4')
  })

  it('has a path for every symbol', () => {
    for (const path of Object.values(mapSymbolPaths)) expect(path).toMatch(/^M[\d.\s]+/)
  })
})

describe('drawSymbol', () => {
  it('fills the symbol path even-odd, scaled from its 24 unit box to the size and centred on the point, and restores the state', () => {
    const calls: string[] = []
    const ctx = {
      save: () => calls.push('save'),
      restore: () => calls.push('restore'),
      translate: (x: number, y: number) => calls.push(`translate ${x} ${y}`),
      scale: (x: number, y: number) => calls.push(`scale ${x} ${y}`),
      fill: (path: { d: string }, rule: string) => calls.push(`fill ${path.d === mapSymbolPaths.stop} ${rule}`),
    }
    vi.stubGlobal(
      'Path2D',
      class {
        constructor(public d: string) {}
      },
    )
    drawSymbol(ctx as unknown as CanvasRenderingContext2D, 'stop', 30, 20, 12)
    expect(calls).toEqual(['save', 'translate 24 14', 'scale 0.5 0.5', 'fill true evenodd', 'restore'])
    vi.unstubAllGlobals()
  })
})

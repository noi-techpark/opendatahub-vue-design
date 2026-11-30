// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { afterEach, describe, expect, it, vi } from 'vitest'
import { MAX_COUNTS, bandsImageId, drawBands, drawRing, extraOf, parseBandsImageId } from './bandImage'
import type { BandSet } from './bandImage'
import type { BandEntry } from './bands'
import { symbolGlyph } from './symbols'

const theme = { surface: 'S', ink: 'I', letter: 'L', neutral: 'N', dimmed: 'D', focus: 'F', font: 'Sans' }

function stubCanvas() {
  const texts: Array<[string, number, number]> = []
  const rects: Array<{ fill: string; y: number; h: number }> = []
  const symbols: Array<{ path: string; color: string }> = []
  const context = new Proxy(
    { fillStyle: '', strokeStyle: '', font: '' } as Record<string, unknown>,
    {
      get(target, name: string) {
        if (name === 'measureText') return (text: string) => ({ width: text.length * 6 })
        if (name === 'fill') return (path?: { d?: string }, rule?: string) => rule === 'evenodd' && symbols.push({ path: path?.d ?? '', color: String(target.fillStyle) })
        if (name === 'fillText') return (text: string, x: number, y: number) => texts.push([text, x, y])
        if (name === 'fillRect') return (_x: number, y: number, _w: number, h: number) => rects.push({ fill: String(target.fillStyle), y, h })
        if (name === 'getImageData') return (_x: number, _y: number, w: number, h: number) => ({ width: w, height: h })
        if (name in target) return target[name]
        return () => undefined
      },
      set(target, name: string, value) {
        target[name] = value
        return true
      },
    },
  )
  vi.stubGlobal(
    'Path2D',
    class {
      constructor(public d?: string) {}
      addPath() {}
      arc() {}
      closePath() {}
    },
  )
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as never)
  return { texts, rects, symbols }
}

const entry = (letter: string, count: number): BandEntry => ({ letter, color: `c${letter}`, count })
const set: BandSet = { layers: [{ id: 'a', letter: 'A', color: 'ca' }, { id: 'p', letter: 'P', color: 'cp' }, { id: 'b', letter: 'B', color: 'cb' }], maxBands: 4, bandHeight: 13 }

describe('banded pin image ids', () => {
  it('names an image by its layer set and the count of each layer, and reads it back', () => {
    const id = bandsImageId('s1', [207, 55, 0])
    expect(id).toBe('bands|s1|207,55,0')
    expect(parseBandsImageId(id, new Map([['s1', set]]))!.entries).toEqual([
      { letter: 'A', color: 'ca', layerId: 'a', count: 207 },
      { letter: 'P', color: 'cp', layerId: 'p', count: 55 },
      { letter: 'B', color: 'cb', layerId: 'b', count: 0 },
    ])
  })

  it('reads the counts a server cluster sends as JSON, by layer id, and refuses what is not valid', () => {
    const sets = new Map([['t1', set]])
    const parsed = parseBandsImageId('bandsjson|t1|14|{"a":4,"b":9,"zzz":1}', sets)!
    expect(parsed.entries.map((e) => e.count)).toEqual([4, 0, 9])
    expect(parsed.total).toBe(14)
    expect(parseBandsImageId('bandsjson|t1|3|{broken', sets)).toBeUndefined()
    expect(parseBandsImageId(`bandsjson|t1|3|{"a":1,"pad":"${'x'.repeat(MAX_COUNTS)}"}`, sets)).toBeUndefined()
    expect(parseBandsImageId('bandsjson|t1|x|{"a":1}', sets)).toBeUndefined()
    expect(parseBandsImageId('bandsjson|t1|9|{"zzz":9}', sets)).toEqual({ entries: expect.any(Array), total: 9 })
    expect(parseBandsImageId('bands|nope|1,2,3', sets)).toBeUndefined()
    expect(parseBandsImageId('bands|t1|1,2', sets)).toBeUndefined()
    expect(parseBandsImageId('bands|t1|1,-2,3', sets)).toBeUndefined()
    expect(parseBandsImageId('pin|normal|||', sets)).toBeUndefined()
  })
})

describe('drawBands (TS-21)', () => {
  afterEach(() => vi.restoreAllMocks())

  it('keeps 69 px of width and grows only in height: 76, 81.5, 94.5 and 107.5 for two to five layers', () => {
    stubCanvas()
    const size = (entries: BandEntry[]) => {
      const pixels = drawBands(entries, theme, 2)!
      return [pixels.width / 2, pixels.height / 2]
    }
    expect(size([entry('A', 5), entry('P', 3)])).toEqual([69, 76])
    expect(size([entry('A', 5), entry('P', 3), entry('B', 2)])).toEqual([69, 81.5])
    expect(size([entry('A', 5), entry('P', 3), entry('B', 2), entry('T', 1)])).toEqual([69, 94.5])
    expect(size(['A', 'P', 'B', 'T', 'H', 'S'].map((letter, i) => entry(letter, 6 - i)))).toEqual([69, 107.5])
  })

  it('writes a band per layer with its letter and count, the "+N" band, and the total below', () => {
    const calls = stubCanvas()
    drawBands(['A', 'P', 'B', 'T', 'H', 'S'].map((letter, i) => entry(letter, 100 - i * 10)), theme, 2)
    expect(calls.texts.map(([text]) => text)).toEqual(['+2', 'T 70', 'B 80', 'P 90', 'A 100', '450'])
  })

  it('draws the symbol of a layer beside its count in its band, and the letters of the others as text', () => {
    const calls = stubCanvas()
    drawBands([entry(symbolGlyph('stop'), 40), entry('P', 12), entry(symbolGlyph('station'), 3)], theme, 2)
    expect(calls.symbols).toHaveLength(2)
    expect(calls.symbols.every((s) => s.color === 'L')).toBe(true)
    expect(calls.texts.map(([text]) => text)).toEqual(['3', 'P 12', '40', '55'])
  })

  it('draws the neutral pin with the cluster\'s own total when no known layer is among the counts', () => {
    const calls = stubCanvas()
    drawBands([entry('A', 0), entry('P', 0)], theme, 2, 4, 13, 9)
    expect(calls.texts.map(([text]) => text)).toEqual(['9'])
  })

  it('draws today\'s pin with the total when one layer holds the whole cluster', () => {
    const calls = stubCanvas()
    const pixels = drawBands([entry('A', 40), entry('P', 0)], theme, 2)!
    expect([pixels.width, pixels.height]).toEqual([138, 152])
    expect(calls.texts.map(([text]) => text)).toEqual(['A', '40'])
  })

  it('draws the focus ring as tall as the pin', () => {
    stubCanvas()
    const ring = drawRing(18.5, theme, 2)!
    expect(ring.height / 2).toBe(94.5)
    expect(extraOf([entry('A', 1), entry('B', 1), entry('C', 1), entry('D', 1)])).toBe(18.5)
    expect(extraOf([entry('A', 1), entry('B', 0)])).toBe(0)
  })

  it('returns nothing where there is no canvas', () => {
    expect(drawBands([entry('A', 1), entry('B', 2)], theme, 2)).toBeUndefined()
  })
})

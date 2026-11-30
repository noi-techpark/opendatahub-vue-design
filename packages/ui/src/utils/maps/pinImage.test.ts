// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { afterEach, describe, expect, it, vi } from 'vitest'
import { contrastRatio, parseColor } from './colors'
import { symbolGlyph } from './symbols'
import { calloutDotImageId, calloutImageId, calloutStretch, calloutTint, dotImageId, drawCallout, drawCalloutDot, drawDot, drawPin, parseCalloutImageId, parseDotImageId, parsePinImageId, pinImageId, pinTheme, pinHeight, pinWidth } from './pinImage'

const theme = { surface: 'S', ink: 'I', letter: 'L', neutral: 'N', dimmed: 'D', focus: 'F', font: 'Sans' }

function stubCanvas() {
  const fills: unknown[] = []
  const strokes: unknown[] = []
  const texts: string[] = []
  const textColors: unknown[] = []
  const symbols: Array<{ path: string; color: unknown }> = []
  const context = {
    fillStyle: '',
    strokeStyle: '',
    scale: vi.fn(),
    fill(path?: { d?: string }, rule?: string) {
      if (rule === 'evenodd') symbols.push({ path: path?.d ?? '', color: this.fillStyle })
      else fills.push(this.fillStyle)
    },
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    stroke() {
      strokes.push(this.strokeStyle)
    },
    fillText(text: string) {
      texts.push(text)
      textColors.push(this.fillStyle)
    },
    beginPath: vi.fn(),
    arc: vi.fn(),
    roundRect: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    closePath: vi.fn(),
    drawImage: vi.fn(),
    getImageData: (_x: number, _y: number, w: number, h: number) => ({ width: w, height: h }),
  }
  vi.stubGlobal(
    'Path2D',
    class {
      constructor(public d?: string) {}
    },
  )
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as never)
  return { fills, strokes, texts, textColors, symbols }
}

describe('pin image', () => {
  afterEach(() => vi.restoreAllMocks())

  it('round-trips the image id, including a letter with a bar and an empty colour', () => {
    const spec = { state: 'active' as const, color: 'hsl(1, 100%, 75%)', initial: '|', count: '1' as const }
    expect(parsePinImageId(pinImageId(spec))).toEqual(spec)
    expect(parsePinImageId('pin|normal|||')).toEqual({ state: 'normal', color: '', initial: '', count: '' })
    expect(parsePinImageId('other|normal||')).toBeUndefined()
    expect(parsePinImageId('pin|odd||')).toBeUndefined()
  })

  it('draws a pin of 69x76 at the given ratio in token colours', () => {
    const calls = stubCanvas()
    const pixels = drawPin({ state: 'normal', color: 'hsl(9, 100%, 75%)', initial: 'P', count: '1' }, theme, 2)!
    expect([pixels.width, pixels.height]).toEqual([pinWidth * 2, pinHeight * 2])
    expect(calls.fills).toEqual(['S', 'hsl(9, 100%, 75%)', 'S'])
    expect(calls.texts).toEqual(['P', '1'])
    expect(calls.textColors).toEqual(['L', 'I'])
  })

  it('draws the symbol of a layer in the disc in the letter colour, with the count below it, and no letter', () => {
    const calls = stubCanvas()
    drawPin({ state: 'normal', color: 'C', initial: symbolGlyph('stop'), count: '12' }, theme, 1)
    expect(calls.symbols).toEqual([{ path: expect.stringContaining('M12 1.5'), color: 'L' }])
    expect(calls.texts).toEqual(['12'])
    expect(calls.textColors).toEqual(['I'])
  })

  it('names the image of a symbol pin with its glyph and reads it back', () => {
    const spec = { state: 'normal' as const, color: 'C', initial: symbolGlyph('station'), count: '3' }
    expect(parsePinImageId(pinImageId(spec))).toEqual(spec)
    expect(parseDotImageId(dotImageId({ ...spec, count: '' }))).toEqual({ ...spec, count: '' })
  })

  it('draws the symbol small in the dot of a place and the count alone in a bubble', () => {
    const place = stubCanvas()
    drawDot({ state: 'normal', color: 'C', initial: symbolGlyph('stop'), count: '' }, theme, 1)
    expect(place.symbols).toHaveLength(1)
    expect(place.texts).toEqual([])
    const bubble = stubCanvas()
    drawDot({ state: 'normal', color: 'C', initial: symbolGlyph('stop'), count: '25' }, theme, 1)
    expect(bubble.symbols).toEqual([])
    expect(bubble.texts).toEqual(['25'])
  })

  it('draws the count of a compact cluster in the disc in the letter colour', () => {
    const calls = stubCanvas()
    drawPin({ state: 'normal', color: 'C', initial: 'P', count: '12', compact: true }, theme, 1)
    expect(calls.texts).toEqual(['12'])
    expect(calls.textColors).toEqual(['L'])
  })

  it('rings a live marker in ink and leaves the dot of a place without one', () => {
    const live = { state: 'normal' as const, color: 'C', initial: 'V', count: '', live: true }
    expect(parseDotImageId(dotImageId(live))).toEqual(live)
    expect(parseDotImageId('dot|normal|C|V|')).toEqual({ state: 'normal', color: 'C', initial: 'V', count: '' })
    const ringed = stubCanvas()
    drawDot(live, theme, 1)
    expect(ringed.fills).toEqual(['I', 'S', 'C'])
    expect(ringed.textColors).toEqual(['L'])
    const plain = stubCanvas()
    drawDot({ ...live, live: undefined }, theme, 1)
    expect(plain.fills).toEqual(['S', 'C'])
  })

  it('uses the neutral token without a colour and the grey for a dimmed pin', () => {
    const calls = stubCanvas()
    drawPin({ state: 'normal', color: '', initial: '', count: '' }, theme, 2)
    expect(calls.fills[1]).toBe('N')
    drawPin({ state: 'dim', color: 'x', initial: '', count: '' }, theme, 2)
    expect(calls.fills.at(-2)).toBe('D')
  })

  it('outlines an active pin in its colour and draws the focus ring as an outline only', () => {
    const calls = stubCanvas()
    drawPin({ state: 'active', color: 'C', initial: '', count: '' }, theme, 3)
    expect(calls.strokes).toEqual(['C'])
    const ring = stubCanvas()
    drawPin({ state: 'ring', color: '', initial: '', count: '' }, theme, 2)
    expect(ring.strokes).toEqual(['F'])
    expect(ring.fills).toEqual([])
  })

  it('returns nothing where there is no canvas', () => {
    expect(drawPin({ state: 'normal', color: '', initial: '', count: '' }, theme, 2)).toBeUndefined()
  })

  it('reads its colours from the tokens of the element, the letter falling back to ink', () => {
    const element = document.createElement('div')
    element.style.setProperty('--color-focus', '1 2 3')
    document.body.append(element)
    expect(pinTheme(element).focus).toBe('rgb(1, 2, 3)')
    element.style.setProperty('--color-ink', '4 5 6')
    expect(pinTheme(element).letter).toBe('rgb(4, 5, 6)')
    element.style.setProperty('--color-map-letter', '7 8 9')
    expect(pinTheme(element)).toMatchObject({ ink: 'rgb(4, 5, 6)', letter: 'rgb(7, 8, 9)' })
    element.remove()
  })

  describe('callout', () => {
    const light = { ...theme, surface: 'rgb(255, 255, 255)', ink: 'rgb(31, 33, 37)', dimmed: 'rgb(180, 180, 180)' }

    it('round-trips the ids of the pill and of its dot, and refuses another head or state', () => {
      expect(parseCalloutImageId(calloutImageId('dim', 'rgb(1, 2, 3)'))).toEqual({ dot: false, state: 'dim', color: 'rgb(1, 2, 3)' })
      expect(parseCalloutImageId(calloutDotImageId('normal', ''))).toEqual({ dot: true, state: 'normal', color: '' })
      expect(parseCalloutImageId('callout|active|red')).toBeUndefined()
      expect(parseCalloutImageId('live|normal|red|V|')).toBeUndefined()
    })

    it('tints the pill lightly with the layer colour, and lighter still where the ink would fall under 4.5:1', () => {
      expect(calloutTint('rgb(237, 97, 97)', light)).toBe('rgb(252, 228, 228)')
      const pale = { ...light, ink: 'rgb(110, 110, 110)' }
      expect(calloutTint('#000000', pale)).not.toBe('rgb(212, 212, 212)')
      for (const [color, on] of [['#000000', pale], ['#000000', light], ['#ff0000', light], ['#0000ff', pale], ['rgb(237, 97, 97)', light]] as const) {
        expect(contrastRatio(parseColor(calloutTint(color, on))!, parseColor(on.ink)!)).toBeGreaterThanOrEqual(4.5)
      }
      expect(calloutTint('hsl(1, 100%, 50%)', light)).toBe(light.surface)
    })

    it('stretches only beside the tail and in the body, in image pixels', () => {
      expect(calloutStretch(2)).toEqual({ stretchX: [[26, 30], [50, 54]], stretchY: [[22, 26]], content: [24, 6, 56, 42] })
      expect(calloutStretch(3).content).toEqual([36, 9, 84, 63])
    })

    it('draws the pill as a rim of the colour round its tint, in the dimmed token when dimmed', () => {
      const calls = stubCanvas()
      const pixels = drawCallout('normal', 'rgb(237, 97, 97)', light, 2)!
      expect([pixels.width, pixels.height]).toEqual([80, 62])
      expect(calls.fills).toEqual(['rgb(237, 97, 97)', 'rgb(252, 228, 228)'])
      calls.fills.length = 0
      drawCallout('dim', 'rgb(237, 97, 97)', light, 2)
      expect(calls.fills[0]).toBe('rgb(180, 180, 180)')
    })

    it('draws the dot as a 6 px disc of the colour, and a dimmed one ringed in ink', () => {
      const calls = stubCanvas()
      expect(drawCalloutDot('normal', 'red', light, 2)).toEqual({ width: 12, height: 12 })
      expect(calls.fills).toEqual(['red'])
      calls.fills.length = 0
      drawCalloutDot('dim', 'red', light, 2)
      expect(calls.fills).toEqual([light.ink, 'rgb(180, 180, 180)'])
    })
  })
})

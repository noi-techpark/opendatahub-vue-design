// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { afterEach, describe, expect, it, vi } from 'vitest'
import { drawPin, parsePinImageId, pinImageId, pinTheme, pinHeight, pinWidth } from './pinImage'

const theme = { surface: 'S', ink: 'I', neutral: 'N', dimmed: 'D', focus: 'F', font: 'Sans' }

function stubCanvas() {
  const fills: unknown[] = []
  const strokes: unknown[] = []
  const texts: string[] = []
  const context = {
    fillStyle: '',
    strokeStyle: '',
    scale: vi.fn(),
    fill() {
      fills.push(this.fillStyle)
    },
    stroke() {
      strokes.push(this.strokeStyle)
    },
    fillText: (text: string) => texts.push(text),
    drawImage: vi.fn(),
    getImageData: (_x: number, _y: number, w: number, h: number) => ({ width: w, height: h }),
  }
  vi.stubGlobal('Path2D', class {})
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as never)
  return { fills, strokes, texts }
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

  it('reads its colours from the tokens of the element', () => {
    const element = document.createElement('div')
    element.style.setProperty('--color-focus', '1 2 3')
    document.body.append(element)
    expect(pinTheme(element).focus).toBe('rgb(1, 2, 3)')
    element.remove()
  })
})

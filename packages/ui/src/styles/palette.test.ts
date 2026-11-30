// @vitest-environment node
// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// The chart series must stay apart for readers with a colour-vision deficiency: Machado, Oliveira and
// Fernandes (2009) at full severity on linear sRGB, then CIE76 ΔE in CIELAB (D65).
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

type Rgb = [number, number, number]
type Matrix = [Rgb, Rgb, Rgb]

const tokens = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8')
const chart = Array.from({ length: 8 }, (_, i) => {
  const found = new RegExp(`--color-chart-${i + 1}: (\\d+) (\\d+) (\\d+);`).exec(tokens)
  if (!found) throw new Error(`--color-chart-${i + 1} is missing`)
  return found.slice(1).map(Number) as Rgb
})

const band = Array.from({ length: 8 }, (_, i) => {
  const read = (name: string) => {
    const found = new RegExp(`--color-${name}: (\\d+) (\\d+) (\\d+);`).exec(tokens)
    if (!found) throw new Error(`--color-${name} is missing`)
    return found.slice(1).map(Number) as Rgb
  }
  return { fill: read(`band-${i + 1}`), ink: read(`band-ink-${i + 1}`) }
})

const visions: Record<string, Matrix | undefined> = {
  normal: undefined,
  protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
}

const linear = (channel: number) => {
  const c = channel / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

function lab(rgb: Rgb, matrix: Matrix | undefined): Rgb {
  let l = rgb.map(linear) as Rgb
  if (matrix) l = matrix.map((row) => Math.min(1, Math.max(0, row[0] * l[0] + row[1] * l[1] + row[2] * l[2]))) as Rgb
  const x = (0.4124564 * l[0] + 0.3575761 * l[1] + 0.1804375 * l[2]) / 0.95047
  const y = 0.2126729 * l[0] + 0.7151522 * l[1] + 0.072175 * l[2]
  const z = (0.0193339 * l[0] + 0.119192 * l[1] + 0.9503041 * l[2]) / 1.08883
  const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116)
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))]
}

const deltaE = (a: Rgb, b: Rgb) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
const luminance = (rgb: Rgb) => 0.2126 * linear(rgb[0]) + 0.7152 * linear(rgb[1]) + 0.0722 * linear(rgb[2])
const contrast = (a: Rgb, b: Rgb) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi! + 0.05) / (lo! + 0.05)
}
const contrastOnWhite = (rgb: Rgb) => 1.05 / (0.2126 * linear(rgb[0]) + 0.7152 * linear(rgb[1]) + 0.0722 * linear(rgb[2]) + 0.05)

describe('chart palette', () => {
  it.each(Object.keys(visions))('keeps every pair of series at least 12 ΔE apart under %s', (vision) => {
    const labs = chart.map((rgb) => lab(rgb, visions[vision]))
    const close: string[] = []
    for (let i = 0; i < labs.length; i++) {
      for (let j = i + 1; j < labs.length; j++) {
        const d = deltaE(labs[i]!, labs[j]!)
        if (d < 12) close.push(`chart-${i + 1}/chart-${j + 1}: ${d.toFixed(1)}`)
      }
    }
    expect(close).toEqual([])
  })

  it('keeps every series at least 4:1 against white', () => {
    expect(chart.map(contrastOnWhite).filter((ratio) => ratio < 4)).toEqual([])
  })

  it('measures as the published simulation does', () => {
    // The pair the databrowser found indistinguishable before the palette changed: violet and blue under deuteranopia.
    expect(deltaE(lab([47, 109, 176], visions.deuteranopia), lab([111, 88, 176], visions.deuteranopia))).toBeCloseTo(0.29, 1)
  })
})

describe('band palette', () => {
  it.each(Object.keys(visions))('keeps every pair of state tints at least 10 ΔE apart under %s', (vision) => {
    const labs = band.map(({ fill }) => lab(fill, visions[vision]))
    const close: string[] = []
    for (let i = 0; i < labs.length; i++) {
      for (let j = i + 1; j < labs.length; j++) {
        const d = deltaE(labs[i]!, labs[j]!)
        if (d < 10) close.push(`band-${i + 1}/band-${j + 1}: ${d.toFixed(1)}`)
      }
    }
    expect(close).toEqual([])
  })

  it('keeps every ink at least 7:1 on its own tint', () => {
    expect(band.map(({ fill, ink }, i) => [i + 1, contrast(ink, fill)] as const).filter(([, ratio]) => ratio < 7)).toEqual([])
  })
})

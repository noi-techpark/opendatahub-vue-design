// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { labFeatures, layersFor } from './lab-data'
import { grownGeometry, grownPinSvg } from './lab-grown-pin'
import { presets } from './lab-pins'

describe('map lab data', () => {
  it('is the same on every run and covers every layer', () => {
    const first = labFeatures()
    expect(labFeatures()).toEqual(first)
    expect(first).toHaveLength(1750)
    for (const layer of layersFor(3)) expect(first.some((feature) => feature.properties.layer === layer.id)).toBe(true)
  })
})

describe('marker presets', () => {
  it('give each preset the radius that keeps its markers apart', () => {
    expect(presets.pin69.radius).toBe(103)
    expect(presets.pin40.radius).toBeLessThan(presets.pin69.radius)
    expect(presets.dot.radius).toBeLessThan(presets.pin40.radius)
  })
})

describe('banded pin', () => {
  it('keeps today\'s size up to three layers and grows only in height after', () => {
    for (const layers of [2, 3]) expect(grownGeometry(layers)).toMatchObject({ extra: 0, height: 76 })
    expect(grownGeometry(4).extra).toBeCloseTo(10.5)
    expect(grownGeometry(5).height).toBeCloseTo(97.5)
    for (let layers = 2; layers <= 8; layers++) expect(grownGeometry(layers).band).toBeGreaterThanOrEqual(11)
  })

  it('is one band per layer and the total below, as svg with unique ids', () => {
    const entries = [
      { letter: 'A', color: 'red', count: 234 },
      { letter: 'P', color: 'blue', count: 66 },
    ]
    const first = grownPinSvg(entries)
    expect(first).toContain('A 234')
    expect(first).toContain('>300<')
    expect(grownPinSvg(entries)).not.toBe(first)
  })
})

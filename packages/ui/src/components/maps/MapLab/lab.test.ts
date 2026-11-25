// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { labFeatures, layersFor } from './lab-data'
import { grownHeight, grownRadius, grownWidth, presets } from './lab-pins'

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

describe('grown pin', () => {
  it('is today\'s pin at 1.25x and its radius is its diagonal, wider than the pin\'s', () => {
    expect([grownWidth, grownHeight]).toEqual([86, 95])
    expect(grownRadius).toBe(128)
    expect(grownRadius).toBeGreaterThan(presets.pin69.radius)
  })
})

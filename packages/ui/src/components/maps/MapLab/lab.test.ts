// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { labFeatures, labLayers } from './lab-data'
import { presets } from './lab-pins'

describe('map lab data', () => {
  it('is the same on every run and covers every layer', () => {
    const first = labFeatures()
    expect(labFeatures()).toEqual(first)
    expect(first).toHaveLength(1750)
    for (const layer of labLayers) expect(first.some((feature) => feature.properties.layer === layer.id)).toBe(true)
  })
})

describe('marker presets', () => {
  it('give each preset the radius that keeps its markers apart', () => {
    expect(presets.pin69.radius).toBe(103)
    expect(presets.pin40.radius).toBeLessThan(presets.pin69.radius)
    expect(presets.dot.radius).toBeLessThan(presets.pin40.radius)
  })
})

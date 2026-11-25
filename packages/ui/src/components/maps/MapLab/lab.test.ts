// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { labFeatures, layersFor } from './lab-data'
import { bandsFor, grownGeometry, grownPinSvg, grownRadius } from './lab-grown-pin'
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
  it('gives every band the readable height and grows only in height', () => {
    expect(grownGeometry(2)).toMatchObject({ extra: 0, height: 76 })
    expect(grownGeometry(3).extra).toBeCloseTo(5.5)
    expect(grownGeometry(4).height).toBeCloseTo(94.5)
    expect(grownGeometry(5).height).toBeCloseTo(107.5)
    for (let bands = 2; bands <= 8; bands++) {
      expect(grownGeometry(bands).band).toBeGreaterThanOrEqual(13)
      expect(grownGeometry(bands).font).toBeGreaterThanOrEqual(10)
    }
  })

  it('shows at most maxBands layers, then one +N band', () => {
    expect(bandsFor(3)).toBe(3)
    expect(bandsFor(4)).toBe(4)
    expect(bandsFor(8)).toBe(5)
    expect(bandsFor(8, 6)).toBe(7)
    const entries = ['A', 'B', 'C', 'D', 'E', 'F'].map((letter, i) => ({ letter, color: 'red', count: 10 * (i + 1) }))
    const svg = grownPinSvg(entries)
    expect(svg).toContain('+2')
    expect(svg).toContain('F 60')
    expect(svg).not.toContain('A 10')
    expect(grownPinSvg(entries, '#111', '#fff', 6)).toContain('A 10')
  })

  it('derives the cluster radius from the tallest possible pin', () => {
    expect(grownRadius(1)).toBe(103)
    expect(grownRadius(2)).toBe(133)
    expect(grownRadius(3)).toBe(139)
    expect(grownRadius(4)).toBe(152)
    expect(grownRadius(5)).toBe(166)
    expect(grownRadius(8)).toBe(166)
    expect(grownRadius(8, 6)).toBeGreaterThan(grownRadius(8))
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

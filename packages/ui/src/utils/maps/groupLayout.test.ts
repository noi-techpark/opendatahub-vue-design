// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { HEAD, MAX_SCALE, MIN_SCALE, ringLayout } from './groupLayout'

const radius = (s: { dx: number; dy: number }) => Math.round(Math.hypot(s.dx, s.dy))
const gap = (a: { dx: number; dy: number }, b: { dx: number; dy: number }) => Math.hypot(a.dx - b.dx, a.dy - b.dy)

describe('ringLayout', () => {
  it('puts the first satellite at the top of the inner ring and goes clockwise', () => {
    const { satellites, inner } = ringLayout(3)
    expect(satellites[0]).toMatchObject({ dx: 0, dy: -inner })
    const two = ringLayout(2).satellites
    expect(two[0]!.dx).toBeGreaterThan(0)
    expect(two[0]!.dy).toBeLessThan(0)
    expect(two[1]!.dx).toBeLessThan(0)
    expect(satellites[1]!.dx).toBeGreaterThan(0)
    expect(satellites.every((s) => radius(s) === inner)).toBe(true)
  })

  it('keeps the heads of the pins from touching the centre or each other', () => {
    for (const count of [2, 3, 6, 12, 25, 40]) {
      const { satellites, inner } = ringLayout(count)
      const head = HEAD * satellites[0]!.scale
      expect(inner).toBeGreaterThanOrEqual((HEAD + head) / 2)
      for (const [i, a] of satellites.entries()) for (const b of satellites.slice(i + 1)) expect(gap(a, b)).toBeGreaterThanOrEqual(head)
    }
  })

  it('shrinks satellites from 0.92 to 0.58 of the pin as the group grows', () => {
    expect(ringLayout(2).satellites[0]!.scale).toBe(MAX_SCALE)
    expect(ringLayout(30).satellites[0]!.scale).toBe(MIN_SCALE)
    expect(ringLayout(12).satellites[0]!.scale).toBeLessThan(MAX_SCALE)
  })

  it('opens a second ring only when the first is full, and gives every satellite its own place', () => {
    expect(new Set(ringLayout(5).satellites.map(radius)).size).toBe(1)
    const { satellites } = ringLayout(25)
    expect(satellites).toHaveLength(25)
    expect(new Set(satellites.map(radius)).size).toBeGreaterThan(1)
    expect(new Set(satellites.map((s) => `${s.dx},${s.dy}`)).size).toBe(25)
  })

  it('reports how far the farthest satellite is, for the disc', () => {
    const small = ringLayout(3)
    expect(small.extent).toBe(small.inner)
    expect(ringLayout(25).extent).toBeGreaterThan(ringLayout(25).inner)
  })
})

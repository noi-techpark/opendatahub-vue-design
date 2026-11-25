// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { clusterCell, convexHull, inShape, withinArea } from './geo'
import type { MultiPolygonGeometry, Position } from './types'

describe('convexHull', () => {
  it('keeps the outer positions, closed, and leaves the inner ones out', () => {
    const hull = convexHull([[0, 0], [4, 0], [4, 4], [0, 4], [2, 2], [1, 3], [3, 1]])!
    expect(hull).toHaveLength(5)
    expect(hull[0]).toEqual(hull[4])
    expect(hull.map(([x, y]) => `${x},${y}`).sort()).toEqual(['0,0', '0,0', '0,4', '4,0', '4,4'])
  })

  it('gives nothing for fewer than three distinct or for collinear positions', () => {
    expect(convexHull([[0, 0], [0, 0], [1, 1]])).toBeUndefined()
    expect(convexHull([[0, 0], [1, 1], [2, 2]])).toBeUndefined()
  })

  it('does not change the order of its input', () => {
    const input: Position[] = [[3, 3], [0, 0], [3, 0]]
    convexHull(input)
    expect(input).toEqual([[3, 3], [0, 0], [3, 0]])
  })
})

describe('clusterCell', () => {
  it('is the area of `radius` pixels around the position, smaller as the zoom grows', () => {
    const coarse = clusterCell([11, 46.5], 8, 103)
    const fine = clusterCell([11, 46.5], 10, 103)
    expect(coarse[0]).toBeLessThan(11)
    expect(coarse[2]).toBeGreaterThan(11)
    expect(coarse[1]).toBeLessThan(46.5)
    expect(coarse[3]).toBeGreaterThan(46.5)
    expect(fine[2] - fine[0]).toBeCloseTo((coarse[2] - coarse[0]) / 4, 3)
  })
})

describe('withinArea and inShape', () => {
  const area: MultiPolygonGeometry = { type: 'MultiPolygon', coordinates: [[[[0, 0], [2, 0], [2, 2], [0, 0]]], [[[10, 10], [12, 10], [12, 12], [10, 10]]]] }

  it('takes a multi-polygon', () => {
    expect(inShape([1.5, 0.5], area)).toBe(true)
    expect(inShape([11.5, 10.5], area)).toBe(true)
    expect(inShape([5, 5], area)).toBe(false)
    expect(withinArea([{ lng: 1.5, lat: 0.5 }, { lng: 5, lat: 5 }, { lng: 11.5, lat: 10.5 }], area)).toHaveLength(2)
  })
})

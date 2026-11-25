// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { bboxOf, parseShape, polygonsOf, rectangle, shapeLimits, simplifyShape, validateShape, vertexCount } from './shape'
import type { Shape } from './shape'
import type { Position } from './types'
import { toWkt } from './wkt'

// A closed, wobbling ring of `n` vertices around (11.5, 46.5): each vertex is off the straight line by more than the tolerance.
function wobble(n: number, radius = 0.4, centre: Position = [11.5, 46.5]): Position[] {
  const ring: Position[] = []
  for (let i = 0; i < n; i++) {
    const angle = (2 * Math.PI * i) / n
    const r = radius * (1 + (i % 2 ? 0.05 : -0.05))
    ring.push([centre[0] + r * Math.cos(angle), centre[1] + r * Math.sin(angle)])
  }
  return [...ring, ring[0]!]
}

describe('parseShape', () => {
  it('reads a polygon', () => {
    const result = parseShape('POLYGON ((11 46, 12 46, 12 47, 11 47, 11 46))')
    expect(result.shape?.type).toBe('Polygon')
    expect(bboxOf(result.shape!)).toEqual([11, 46, 12, 47])
  })

  it('reads a multipolygon with a hole', () => {
    const wkt = 'MULTIPOLYGON (((10 45, 13 45, 13 48, 10 45), (11 46, 12 46, 12 47, 11 46)), ((20 45, 21 45, 21 46, 20 45)))'
    const { shape } = parseShape(wkt)
    expect(shape?.type).toBe('MultiPolygon')
    expect(polygonsOf(shape!)).toHaveLength(2)
    expect(polygonsOf(shape!)[0]).toHaveLength(2)
    expect(toWkt(shape!)).toBe(wkt)
  })

  it.each([
    ['POLYGON ((11 46, 12 46, 12 47, 11 46))', undefined],
    ['POLYGON ((11 46, 12 46, 12 47, 13 47))', 'openRing'],
    ['POLYGON ((11 95, 12 46, 12 47, 11 95))', 'range'],
    ['SRID=4326;POLYGON ((11 46, 12 46, 12 47, 11 46))', 'srid'],
    ['POINT (11 46)', 'unsupported'],
    ['LINESTRING (11 46, 12 47)', 'unsupported'],
    ['MULTIPOINT ((1 2))', 'unsupported'],
    ['', 'empty'],
    ['POLYGON ((11 46, 12 46', 'syntax'],
    ['MULTIPOLYGON (((10 45, 13 45, 13 48, 10 45)), ((1 2, 3 4)))', 'tooFewPositions'],
  ])('reads %j as error %s', (wkt, error) => {
    expect(parseShape(wkt).error).toBe(error)
  })
})

describe('validateShape and simplifyShape', () => {
  it('leaves a rectangle as it is', () => {
    const shape = rectangle([11, 46, 12, 47])
    expect(validateShape(shape)).toBeUndefined()
    const result = simplifyShape(shape)
    expect(result.simplified).toBe(false)
    expect(result.wkt).toBe('POLYGON ((11 46, 12 46, 12 47, 11 47, 11 46))')
  })

  it('rounds to five decimals without calling it simplifying', () => {
    const result = simplifyShape({ type: 'Polygon', coordinates: [[[11.123456789, 46], [12, 46], [12, 47], [11.123456789, 46]]] })
    expect(result.wkt).toBe('POLYGON ((11.12346 46, 12 46, 12 47, 11.12346 46))')
    expect(result.simplified).toBe(false)
  })

  it('brings 300 vertices to at most 250 and says it simplified', () => {
    const shape: Shape = { type: 'Polygon', coordinates: [wobble(300)] }
    expect(validateShape(shape)).toBe('tooManyVertices')
    const result = simplifyShape(shape)
    expect(result.error).toBeUndefined()
    expect(result.from).toBe(301)
    expect(result.to).toBeLessThanOrEqual(shapeLimits.vertices)
    expect(result.simplified).toBe(true)
    expect(validateShape(result.shape!)).toBeUndefined()
  })

  it('raises the tolerance until the text fits in 5,000 characters', () => {
    const shape: Shape = { type: 'Polygon', coordinates: [wobble(240, 1.2, [-123.45678, -45.67891])] }
    expect(toWkt(shape, 5).length).toBeGreaterThan(shapeLimits.characters)
    const result = simplifyShape(shape)
    expect(result.error).toBeUndefined()
    expect(result.wkt!.length).toBeLessThanOrEqual(shapeLimits.characters)
  })

  it('refuses eleven polygons and keeps ten', () => {
    const polygon = (i: number): Position[][] => [rectangle([i, 40, i + 0.5, 41]).coordinates[0]!]
    const ten: Shape = { type: 'MultiPolygon', coordinates: Array.from({ length: 10 }, (_, i) => polygon(i)) }
    const eleven: Shape = { type: 'MultiPolygon', coordinates: Array.from({ length: 11 }, (_, i) => polygon(i)) }
    expect(validateShape(ten)).toBeUndefined()
    expect(simplifyShape(eleven).error).toBe('tooManyPolygons')
    expect(validateShape(eleven)).toBe('tooManyPolygons')
    expect(simplifyShape(ten).shape).toBeDefined()
  })

  it('leaves a shape that holds the limits as it is: a small rectangle and a nine-vertex polygon', () => {
    const small = rectangle([11, 46, 11.0006, 46.0006])
    expect(simplifyShape(small)).toMatchObject({ simplified: false, wkt: 'POLYGON ((11 46, 11.0006 46, 11.0006 46.0006, 11 46.0006, 11 46))' })
    const nine: Shape = { type: 'Polygon', coordinates: [wobble(8)] }
    const result = simplifyShape(nine)
    expect(result.simplified).toBe(false)
    expect(result.to).toBe(9)
    expect(result.error).toBeUndefined()
  })

  it('drops a hole that collapses when it has to simplify, and refuses a shape that collapses entirely', () => {
    const hole: Position[] = [[11.5, 46.5], [11.50001, 46.5], [11.50001, 46.50001], [11.5, 46.5]]
    const result = simplifyShape({ type: 'Polygon', coordinates: [wobble(300), hole] })
    expect(result.error).toBeUndefined()
    expect(polygonsOf(result.shape!)[0]).toHaveLength(1)
    const speck: Position[][] = Array.from({ length: 70 }, (_, i) => [[10 + i * 1e-5, 40], [10 + i * 1e-5 + 5e-6, 40], [10 + i * 1e-5, 40.000005], [10 + i * 1e-5, 40]])
    expect(simplifyShape({ type: 'Polygon', coordinates: speck }).error).toBe('collapsed')
  })

  it('is stable: simplifying twice changes nothing', () => {
    const once = simplifyShape({ type: 'Polygon', coordinates: [wobble(300)] })
    const twice = simplifyShape(once.shape!)
    expect(twice.wkt).toBe(once.wkt)
    expect(vertexCount(twice.shape!)).toBe(once.to)
  })
})

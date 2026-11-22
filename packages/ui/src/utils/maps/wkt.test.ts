// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { parseWkt, toWkt } from './wkt'
import type { MapGeometry } from './types'

const samples: Array<[string, MapGeometry]> = [
  ['POINT (11.35 46.49)', { type: 'Point', coordinates: [11.35, 46.49] }],
  ['LINESTRING (11 46, 11.5 46.5, 12 46.2)', { type: 'LineString', coordinates: [[11, 46], [11.5, 46.5], [12, 46.2]] }],
  ['POLYGON ((11 46, 12 46, 12 47, 11 46))', { type: 'Polygon', coordinates: [[[11, 46], [12, 46], [12, 47], [11, 46]]] }],
  [
    'POLYGON ((10 45, 13 45, 13 48, 10 45), (11 46, 12 46, 12 47, 11 46))',
    { type: 'Polygon', coordinates: [[[10, 45], [13, 45], [13, 48], [10, 45]], [[11, 46], [12, 46], [12, 47], [11, 46]]] },
  ],
]

describe('WKT', () => {
  it.each(samples)('round-trips %s', (wkt, geometry) => {
    expect(parseWkt(wkt)).toEqual({ geometry })
    expect(toWkt(geometry)).toBe(wkt)
  })

  it('is lenient about case, whitespace and exponents', () => {
    expect(parseWkt('  point(  1e1   46.5 ) ')).toEqual({ geometry: { type: 'Point', coordinates: [10, 46.5] } })
    expect(parseWkt('LineString\n(11 46,\n12 47)').geometry?.type).toBe('LineString')
  })

  it('trims the serialised numbers', () => {
    expect(toWkt({ type: 'Point', coordinates: [11.123456789, 46.1] })).toBe('POINT (11.1234568 46.1)')
  })

  it.each([
    ['', 'empty'],
    ['POINT EMPTY', 'empty'],
    ['POINT (11)', 'syntax'],
    ['POINT (a b)', 'syntax'],
    ['POINT (11 46', 'syntax'],
    ['POINT (11 46) trailing', 'syntax'],
    ['CIRCLE (1 2)', 'syntax'],
    ['MULTIPOINT ((1 2), (3 4))', 'unsupported'],
    ['GEOMETRYCOLLECTION (POINT (1 2))', 'unsupported'],
    ['POINT (200 46)', 'range'],
    ['POINT (11 96)', 'range'],
    ['LINESTRING (11 46)', 'tooFewPositions'],
    ['POLYGON ((11 46, 12 46, 11 46))', 'tooFewPositions'],
    ['POLYGON ((11 46, 12 46, 12 47, 13 47))', 'openRing'],
    ['POINT Z (11 46 100)', 'syntax'],
  ])('rejects %j as %s', (wkt, error) => {
    expect(parseWkt(wkt)).toEqual({ error })
  })
})

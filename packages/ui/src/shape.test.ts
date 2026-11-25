// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import * as shape from './shape'

describe('the shape entry', () => {
  it('offers the shape and WKT helpers', () => {
    expect(Object.keys(shape).sort()).toEqual(
      ['bboxOf', 'distinctVertices', 'parseShape', 'parseWkt', 'polygonsOf', 'rectangle', 'shapeLimits', 'simplifyShape', 'toWkt', 'validateShape', 'vertexCount'].sort(),
    )
    expect(shape.parseShape('POLYGON ((0 0, 1 0, 1 1, 0 0))').shape?.type).toBe('Polygon')
  })

  it('imports neither Vue nor maplibre-gl, here or in what it reaches', () => {
    const sources = import.meta.glob(['./shape.ts', './utils/maps/{shape,wkt,geo,types}.ts'], { query: '?raw', import: 'default', eager: true })
    expect(Object.keys(sources)).toHaveLength(5)
    for (const [file, source] of Object.entries(sources)) {
      expect(source, file).not.toMatch(/from '(vue|maplibre-gl|terra-draw)[^']*'/)
      expect(source, file).not.toMatch(/\.vue'/)
    }
  })
})

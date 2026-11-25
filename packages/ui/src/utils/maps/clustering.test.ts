// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { markerDiagonal, radiusWarning, resolveClustering, tileRadius } from './clustering'

describe('resolveClustering', () => {
  it('is today\'s pin and radius for one layer, merged with the banded pin from two layers on', () => {
    expect(resolveClustering(undefined, undefined, 1)).toMatchObject({ strategy: 'per-layer', radius: 103, maxBands: 4, clientMaxZoom: 14, tileMaxZoom: 16 })
    expect(resolveClustering(undefined, undefined, 2)).toMatchObject({ strategy: 'merged', radius: 133 })
    expect(resolveClustering(undefined, undefined, 5).radius).toBe(166)
  })

  it('lets the page choose the strategy, the radius, the margin and the bands', () => {
    expect(resolveClustering({ strategy: 'per-layer' }, undefined, 3).radius).toBe(103)
    expect(resolveClustering({ radius: 60 }, undefined, 3).radius).toBe(60)
    expect(resolveClustering({ radiusMargin: 1 }, undefined, 3).radius).toBe(107)
    expect(resolveClustering({ maxBands: 6 }, undefined, 8).radius).toBe(195)
    expect(resolveClustering({ maxZoom: 12 }, undefined, 1)).toMatchObject({ clientMaxZoom: 12, tileMaxZoom: 12 })
  })

  it('takes the radius of the marker preset that avoids overlap: 103, 60 and 40', () => {
    expect(resolveClustering(undefined, { shape: 'compact' }, 3).radius).toBe(60)
    expect(resolveClustering(undefined, { shape: 'dot' }, 1).radius).toBe(40)
    expect(resolveClustering(undefined, { shape: 'pin', size: 0.5 }, 1).radius).toBe(52)
  })

  it('warns when the radius is below the diagonal of the marker, and not otherwise (TS-22)', () => {
    expect(radiusWarning(resolveClustering({ radius: 50 }, undefined, 1))).toContain('50px')
    expect(radiusWarning(resolveClustering(undefined, undefined, 1))).toBeUndefined()
    expect(radiusWarning(resolveClustering(undefined, { shape: 'compact' }, 1))).toBeUndefined()
    expect(radiusWarning(resolveClustering(undefined, { shape: 'dot' }, 1))).toBeUndefined()
    expect(radiusWarning(resolveClustering({ radius: 30 }, { shape: 'dot' }, 1))).toContain('30px')
    expect(markerDiagonal({ shape: 'pin', size: 1 })).toBe(103)
  })
})

describe('tileRadius', () => {
  it('follows only the layers that merge in the source, not the layers on', () => {
    expect(tileRadius(undefined, undefined, 0)).toBe(103)
    expect(tileRadius(undefined, undefined, 1)).toBe(103)
    expect(tileRadius(undefined, undefined, 3)).toBe(139)
    expect(tileRadius({ radius: 60 }, undefined, 3)).toBe(60)
    expect(tileRadius(undefined, { shape: 'compact' }, 3)).toBe(60)
  })
})

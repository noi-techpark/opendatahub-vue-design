// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, expectTypeOf, it } from 'vitest'
import { fieldKey, flag, int, isDefault, list, oneOf, text, triState } from './codecs'
import type { Codec } from './codecs'
import { bbox, coordinateDigits, layerFilter, mapView, parseSelectionKey, selection, selectionKey, shape } from './geo'
import { defineUrlSchema, serialize } from './schema'
import { shapeLimits } from '../maps/shape'

type Case<T> = { name: string; raw: string[]; value: T; written: string[] }

function roundTrips<T>(codec: Codec<T>, cases: Case<T>[]) {
  it.each(cases)('$name', ({ raw, value, written }) => {
    expect(codec.parse(raw)).toEqual(value)
    expect(codec.format(value)).toEqual(written)
  })
}

function invalid<T>(codec: Codec<T>, inputs: string[]) {
  it.each(inputs)('drops %j', (input) => expect(codec.parse([input])).toBeUndefined())
}

describe('text', () => {
  roundTrips(text(), [
    { name: 'plain', raw: ['parking'], value: 'parking', written: ['parking'] },
    { name: 'trimmed', raw: ['  parking '], value: 'parking', written: ['parking'] },
    { name: 'empty', raw: [''], value: '', written: [''] },
  ])
  invalid(text({ maxLength: 3 }), ['abcd'])
  invalid(text({ pattern: /^\d+$/ }), ['abc'])
  it('keeps what the pattern accepts and defaults to the empty string', () => {
    expect(text({ pattern: /^\d+$/ }).parse(['42'])).toBe('42')
    expect(text().default).toBe('')
    expect(text({ default: 'x' }).default).toBe('x')
  })
  it('replaces by default, as typing does', () => expect(text().history).toBe('replace'))
})

describe('int', () => {
  const page = int({ min: 1, max: 9999, default: 1 })
  roundTrips(page, [
    { name: 'a page', raw: ['3'], value: 3, written: ['3'] },
    { name: 'the lowest', raw: ['1'], value: 1, written: ['1'] },
  ])
  invalid(page, ['0', '10000', '-2', '1.5', 'x', '', '1e3', '99999999999999999'])
  it('has no value when it has no default', () => {
    expect(int().default).toBeUndefined()
    expect(int().format(undefined)).toEqual([])
    expect(int({ min: -5 }).parse(['-3'])).toBe(-3)
  })
  it('pushes by default', () => expect(page.history).toBe('push'))
})

describe('oneOf', () => {
  const sort = oneOf(['relevance', 'modified', 'title'], { default: 'relevance' })
  roundTrips(sort, [{ name: 'a member', raw: ['title'], value: 'title', written: ['title'] }])
  invalid(sort, ['Title', 'name', '', '__proto__'])
  it('has no value without a default', () => {
    expect(oneOf(['a']).default).toBeUndefined()
    expect(oneOf(['a']).format(undefined)).toEqual([])
  })
})

describe('flag', () => {
  const off = flag()
  it.each([
    ['1', true],
    ['0', false],
  ])('reads %j as %s', (raw, value) => expect(off.parse([raw])).toBe(value))
  invalid(off, ['yes', '2', '', 'true', 'false', 'TRUE'])
  it('writes 1 for on and 0 for off', () => {
    expect(off.format(true)).toEqual(['1'])
    expect(flag({ default: true }).format(false)).toEqual(['0'])
  })
})

describe('triState', () => {
  const closed = triState()
  roundTrips(closed, [
    { name: 'yes', raw: ['true'], value: true, written: ['true'] },
    { name: 'no', raw: ['false'], value: false, written: ['false'] },
  ])
  invalid(closed, ['1', ''])
  it('writes nothing when not chosen', () => expect(closed.format(undefined)).toEqual([]))
})

describe('list', () => {
  const layers = list(text({ pattern: /^[^\s,]+$/ }), { optional: true })
  roundTrips(layers, [
    { name: 'two items', raw: ['a,b'], value: ['a', 'b'], written: ['a,b'] },
    { name: 'an empty list is not "not set"', raw: [''], value: [], written: [''] },
  ])
  it('drops invalid and repeated items and keeps the rest', () => {
    expect(layers.parse(['a,a,b c,,d'])).toEqual(['a', 'd'])
  })
  it('cuts the list at max, reading and writing', () => {
    expect(list(text(), { max: 2 }).parse(['a,b,c'])).toEqual(['a', 'b'])
    expect(list(text(), { max: 2 }).format(['a', 'b', 'c'])).toEqual(['a,b'])
  })
  it('is not set when optional and absent, empty otherwise', () => {
    expect(layers.default).toBeUndefined()
    expect(list(text()).default).toEqual([])
  })
  it('escapes commas and percent signs inside an item', () => {
    const free = list(text())
    const written = free.format(['a,b', '50%'])
    expect(written).toEqual(['a%2Cb,50%25'])
    expect(free.parse(written)).toEqual(['a,b', '50%'])
  })
  it('is typed by what it keeps: invalid items are dropped, so none is undefined', () => {
    const sorts = list(oneOf(['a', 'b'] as const))
    expectTypeOf(sorts.parse(['a,x'])).toEqualTypeOf<Array<'a' | 'b'> | undefined>()
    expectTypeOf(sorts.default).toEqualTypeOf<Array<'a' | 'b'>>()
    expect(sorts.parse(['a,x,b'])).toEqual(['a', 'b'])
  })

  describe('in the repeat style', () => {
    it('cannot be optional or default to items, because it could not be emptied', () => {
      expect(() => list(text(), { style: 'repeat', optional: true })).toThrow(/empty list/)
      expect(() => list(text(), { style: 'repeat', default: ['a'] })).toThrow(/empty list/)
      expect(() => list(text(), { style: 'repeat', default: [] })).not.toThrow()
    })
    const facet = list(oneOf(['mobility', 'tourism'] as const), { style: 'repeat' })
    it('reads every value and drops unknown ones', () => expect(facet.parse(['mobility', 'x', 'tourism'])).toEqual(['mobility', 'tourism']))
    it('writes one value each', () => expect(facet.format(['tourism', 'mobility'])).toEqual(['tourism', 'mobility']))
    it('writes nothing for the empty list', () => expect(facet.format([])).toEqual([]))
  })
})

describe('bbox', () => {
  const codec = bbox()
  roundTrips(codec, [{ name: 'a box', raw: ['10.5,46.25,12,47.1'], value: [10.5, 46.25, 12, 47.1], written: ['10.5,46.25,12,47.1'] }])
  invalid(codec, ['1,2,3', '1,2,3,x', '-181,0,0,0', '0,0,181,0', '0,91,0,92', '0,50,1,40', ''])
  it('rounds to five decimals', () => expect(codec.format([10.123456789, 46, 11, 47])).toEqual(['10.12346,46,11,47']))
})

describe('mapView', () => {
  const codec = mapView()
  roundTrips(codec, [
    { name: 'a view', raw: ['14/46.4983/11.3548'], value: { zoom: 14, center: [11.3548, 46.4983] }, written: ['14/46.4983/11.3548'] },
    { name: 'the world', raw: ['0/0/0'], value: { zoom: 0, center: [0, 0] }, written: ['0/0/0'] },
    { name: 'a fractional zoom', raw: ['9.5/46.5/11.3'], value: { zoom: 9.5, center: [11.3, 46.5] }, written: ['9.5/46.5/11.3'] },
  ])
  invalid(codec, ['14/46.4', '14/91/11.3', '14/46/181', '25/46/11', '-1/46/11', 'a/b/c', '14/46/11/1', ''])
  it.each([
    [0, 2],
    [1, 2],
    [2, 2],
    [5, 3],
    [9, 4],
    [14, 6],
    [17, 7],
  ])('writes the coordinates of zoom %s with %s decimals', (zoom, digits) => expect(coordinateDigits(zoom)).toBe(digits))
  it('rounds the coordinates by the zoom and the zoom to two decimals', () => {
    expect(codec.format({ zoom: 14.456, center: [11.35481234, 46.49831234] })).toEqual(['14.46/46.498312/11.354812'])
    expect(codec.format({ zoom: 3, center: [11.35481234, 46.49831234] })).toEqual(['3/46.498/11.355'])
  })
  it.each([0, 3, 9, 14, 18])('reopens within a tenth of a pixel of where the map was at zoom %s', (zoom) => {
    const pixel = 360 / (512 * 2 ** zoom)
    for (const [lng, lat] of [[11.35481234, 46.49831234], [-73.98571, 40.74844], [179.99999, -85.05]] as const) {
      const back = codec.parse(codec.format({ zoom, center: [lng, lat] }))!
      expect(Math.abs(back.center[0] - lng)).toBeLessThan(pixel / 10 + 1e-12)
      expect(Math.abs(back.center[1] - lat)).toBeLessThan(pixel / 10 + 1e-12)
    }
  })
  it('writes the same text for views half a pixel apart only when the digits agree, and a different one a pixel away', () => {
    const pixel = 360 / (512 * 2 ** 14)
    const base = fieldKey(codec, { zoom: 14, center: [11.3548, 46.4983] })
    expect(fieldKey(codec, { zoom: 14, center: [11.3548 + pixel / 100, 46.4983] })).toBe(base)
    expect(fieldKey(codec, { zoom: 14, center: [11.3548 + pixel, 46.4983] })).not.toBe(base)
  })
  it('replaces by default, as panning does', () => expect(codec.history).toBe('replace'))
})

describe('selection', () => {
  const codec = selection()
  roundTrips(codec, [
    { name: 'a record', raw: ['parking.stations:P12'], value: { layer: 'parking.stations', id: 'P12' }, written: ['parking.stations:P12'] },
    { name: 'an id with colons', raw: ['urn:a:b:c'], value: { layer: 'urn', id: 'a:b:c' }, written: ['urn:a:b:c'] },
  ])
  invalid(codec, ['nolayer', ':id', 'layer:', ''])
  it('refuses a layer that holds a colon in development', () => expect(() => codec.format({ layer: 'a:b', id: 'c' })).toThrow(/colon/))
  it('converts to and from the key of the map', () => {
    expect(selectionKey({ layer: 'a', id: 'b:c' })).toBe('a:b:c')
    expect(parseSelectionKey('a:b:c')).toEqual({ layer: 'a', id: 'b:c' })
  })
})

describe('layerFilter', () => {
  const codec = layerFilter()
  roundTrips(codec, [
    { name: 'one clause', raw: ['active:true'], value: { active: ['true'] }, written: ['active:true'] },
    { name: 'clauses and alternatives, written sorted', raw: ['origin:FAMAS|A22;active:true'], value: { active: ['true'], origin: ['A22', 'FAMAS'] }, written: ['active:true;origin:A22|FAMAS'] },
    { name: 'escaped separators', raw: ['origin:FAMAS\\:2|a\\|b'], value: { origin: ['FAMAS:2', 'a|b'] }, written: ['origin:FAMAS\\:2|a\\|b'] },
  ])
  invalid(codec, ['active', 'a-b:1', 'origin:1;origin:2', 'origin:a\\x', `n:${'x'.repeat(4096)}`])
  it('is absent with no filter, and an empty one is no filter', () => {
    expect(codec.format({})).toEqual([])
    expect(codec.parse([''])).toEqual({})
  })
  it('pushes, as a filter change does', () => expect(codec.history).toBe('push'))
  it('round-trips hostile values through a whole query', () => {
    const schema = defineUrlSchema({ filter: layerFilter() })
    const value = { origin: ['a&b=c', '%3A', 'x y', '\\', '|;:', 'ä'] }
    const query = serialize(schema.write({ filter: value }))
    expect(schema.read(query).filter).toEqual({ origin: [...value.origin].sort() })
  })
})

describe('shape', () => {
  const codec = shape()
  const square = 'POLYGON((11 46,12 46,12 47,11 47,11 46))'
  it('reads and writes WKT', () => {
    const value = codec.parse([square])!
    expect(value.type).toBe('Polygon')
    expect(codec.format(value)).toEqual([square])
  })
  invalid(codec, ['POINT(1 2)', 'POLYGON((1 2,3 4))', 'SRID=4326;POLYGON((11 46,12 46,12 47,11 47,11 46))', 'nonsense', '', '{"type":"Polygon","coordinates":[[[11,46],[12,46],[12,47],[11,47],[11,46]]]}'])
  it('rejects a shape over the limits', () => {
    const ring = Array.from({ length: shapeLimits.vertices + 5 }, (_, i) => `${(i * 0.001).toFixed(3)} ${i % 2}`)
    expect(codec.parse([`POLYGON((${ring.join(',')},${ring[0]}))`])).toBeUndefined()
  })
  it('does not read the GeoJSON form', () => expect(codec.parse(['{"type":"Polygon","coordinates":[[[11,46],[12,46],[12,47],[11,47],[11,46]]]}'])).toBeUndefined())
  it('simplifies a long shape on write and writes nothing for one that cannot fit', () => {
    const many = Array.from({ length: 400 }, (_, i) => [11 + Math.cos(i / 63.7) * 0.5, 46 + Math.sin(i / 63.7) * 0.5] as [number, number])
    const written = codec.format({ type: 'Polygon', coordinates: [[...many, many[0]!]] })
    expect(written).toHaveLength(1)
    expect(codec.parse(written)).toBeDefined()
    const tooMany = { type: 'MultiPolygon' as const, coordinates: Array.from({ length: shapeLimits.polygons + 1 }, () => [[[0, 0], [1, 0], [1, 1], [0, 0]] as [number, number][]].flat()).map((ring) => [ring]) }
    expect(codec.format(tooMany)).toEqual([])
  })
})

describe('isDefault', () => {
  it('compares what would be written', () => {
    expect(isDefault(int({ default: 1 }), 1)).toBe(true)
    expect(isDefault(int({ default: 1 }), 2)).toBe(false)
    expect(isDefault(list(text(), { optional: true }), [])).toBe(false)
    expect(isDefault(list(text(), { optional: true }), undefined)).toBe(true)
    expect(isDefault(list(text()), [])).toBe(true)
  })
})

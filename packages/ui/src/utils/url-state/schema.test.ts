// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { flag, int, list, oneOf, text, triState } from './codecs'
import { mapView, selection, shape } from './geo'
import { mapFields } from './mapUrlState.fixture'
import { defineUrlSchema, isQueryOnlyChange, serialize, toParams, toQueryRecord, urlBudget, urlQuery } from './schema'

const search = defineUrlSchema({
  q: text(),
  category: list(oneOf(['mobility', 'tourism', 'environment'] as const), { style: 'repeat' }),
  closed: triState(),
  sort: oneOf(['relevance', 'modified', 'title'], { default: 'relevance' }),
  page: int({ min: 1, default: 1 }),
  shape: shape(),
})

describe('read', () => {
  it('gives the defaults for an empty query', () => {
    expect(search.read('')).toEqual({ q: '', category: [], closed: undefined, sort: 'relevance', page: 1, shape: undefined })
    expect(search.read()).toEqual(search.defaults())
  })

  it('reads a query given as a string, URLSearchParams or router record', () => {
    const expected = { q: 'park', category: ['tourism', 'mobility'], page: 2 }
    expect(search.read('?q=park&category=tourism&category=mobility&page=2')).toMatchObject(expected)
    expect(search.read(new URLSearchParams('q=park&category=tourism&category=mobility&page=2'))).toMatchObject(expected)
    expect(search.read({ q: 'park', category: ['tourism', 'mobility'], page: '2' })).toMatchObject(expected)
  })

  it.each([
    ['page=0', { page: 1 }],
    ['page=abc', { page: 1 }],
    ['sort=popularity', { sort: 'relevance' }],
    ['category=nonsense', { category: [] }],
    ['closed=maybe', { closed: undefined }],
    ['shape=POLYGON((1 2,3', { shape: undefined }],
  ])('drops the invalid value of %s without touching the rest', (query, expected) => {
    expect(search.read(`${query}&q=kept`)).toMatchObject({ q: 'kept', ...expected })
  })

  it('reads the first value of a single parameter that repeats', () => expect(search.read('page=3&page=4').page).toBe(3))
})

describe('write', () => {
  const state = search.defaults()

  it('leaves out defaults', () => expect(search.write(state).toString()).toBe(''))

  it('writes in the order of the schema whatever the order of the call', () => {
    const out = search.write({ page: 2, sort: 'title', q: 'park' })
    expect(serialize(out)).toBe('q=park&sort=title&page=2')
  })

  it('keeps every parameter where it stands, the view’s own rewritten in place', () => {
    const out = search.write({ q: 'park' }, 'utm_source=mail&q=old&ref=a&ref=b')
    expect(serialize(out)).toBe('utm_source=mail&q=park&ref=a&ref=b')
  })

  it('places a new parameter after its predecessor in the schema, else before its successor', () => {
    expect(serialize(search.write({ page: 2 }, 'q=x&utm=1'))).toBe('q=x&page=2&utm=1')
    expect(serialize(search.write({ q: 'x' }, 'page=2&utm=1'))).toBe('q=x&page=2&utm=1')
    expect(serialize(search.write({ sort: 'title' }, 'utm=1'))).toBe('utm=1&sort=title')
  })

  it('keeps the fields it was not told about, and removes one reset to its default', () => {
    const out = search.write({ page: undefined }, 'q=park&page=3&sort=title')
    expect(serialize(out)).toBe('q=park&sort=title')
  })

  it('writes repeated lists and drops them when empty', () => {
    expect(serialize(search.write({ category: ['tourism', 'mobility'] }))).toBe('category=tourism&category=mobility')
    expect(serialize(search.write({ category: [] }, 'category=tourism'))).toBe('')
  })

  it('writes a not-chosen tri-state as nothing and a chosen one as its word', () => {
    expect(serialize(search.write({ closed: false }))).toBe('closed=false')
    expect(serialize(search.write({ closed: undefined }, 'closed=true'))).toBe('')
  })

  it('writes the commas of a shape readable and its parentheses encoded, so a link in text keeps its end', () => {
    const area = search.read('shape=POLYGON((11 46,12 46,12 47,11 47,11 46))').shape
    expect(serialize(search.write({ shape: area }))).toBe('shape=POLYGON%28%2811+46,12+46,12+47,11+47,11+46%29%29')
  })

  it('is stable: reading what it wrote and writing again gives the same query', () => {
    const first = serialize(search.write({ q: 'a b', category: ['mobility'], page: 4, closed: true }, 'x=1'))
    const second = serialize(search.write(search.read(first), first))
    expect(second).toBe(first)
  })

  it('canonicalises a hand-made query on the next write', () => {
    const out = search.write(search.read('page=1&q=park&sort=relevance'), 'page=1&q=park&sort=relevance')
    expect(serialize(out)).toBe('q=park')
  })
})

describe('diff and equal', () => {
  const base = search.defaults()

  it('reports nothing for equal states', () => {
    expect(search.diff(base, { ...base })).toEqual({ changed: [], history: undefined })
    expect(search.equal(base, { ...base, category: [] })).toBe(true)
  })

  it('names the fields that changed and picks push when any of them pushes', () => {
    expect(search.diff(base, { ...base, page: 2 })).toEqual({ changed: ['page'], history: 'push' })
    expect(search.diff(base, { ...base, q: 'x', sort: 'title' })).toEqual({ changed: ['q', 'sort'], history: 'push' })
  })

  it('picks replace when all changed fields replace', () => {
    expect(search.diff(base, { ...base, q: 'x' })).toEqual({ changed: ['q'], history: 'replace' })
  })

  it('compares by what would be written, so a move below the precision is no change', () => {
    const view = defineUrlSchema({ map: mapView() })
    const a = view.read('map=14/46.4983/11.3548')
    const b = { map: { zoom: 14, center: [11.3548000001, 46.4983000001] as [number, number] } }
    expect(view.equal(a, b)).toBe(true)
  })
})

describe('prefix', () => {
  const prefixed = search.withPrefix('m1.')

  it('reads and writes only the prefixed names and leaves the host’s own alone', () => {
    expect(prefixed.read('page=5&m1.page=2').page).toBe(2)
    expect(serialize(prefixed.write({ page: 3 }, 'page=5&q=host'))).toBe('page=5&q=host&m1.page=3')
  })

  it('names the parameter of a field', () => {
    expect(prefixed.nameOf('page')).toBe('m1.page')
    expect(search.nameOf('page')).toBe('page')
  })
})

describe('map fields', () => {
  const view = defineUrlSchema({ ...mapFields, tab: oneOf(['a', 'b'], { default: 'a' }) })

  it('read layers, map and sel from one link', () => {
    const state = view.read('layers=acc,park&map=12/46.5/11.35&sel=acc:acc-7&tab=b')
    expect(state).toEqual({ layers: ['acc', 'park'], map: { zoom: 12, center: [11.35, 46.5] }, sel: { layer: 'acc', id: 'acc-7' }, tab: 'b' })
  })

  it('tells all layers on (absent) from none on (empty)', () => {
    expect(view.read('').layers).toBeUndefined()
    expect(view.read('layers=').layers).toEqual([])
    expect(serialize(view.write({ layers: [] }))).toBe('layers=')
    expect(serialize(view.write({ layers: undefined }, 'layers=a'))).toBe('')
  })

  it('writes a shareable link in the schema’s order', () => {
    const out = view.write({ sel: { layer: 'acc', id: 'acc-7' }, map: { zoom: 12, center: [11.35, 46.5] }, layers: ['acc'] })
    expect(serialize(out)).toBe('layers=acc&map=12/46.5/11.35&sel=acc:acc-7')
  })
})

describe('helpers', () => {
  it('converts between the query string and a router record', () => {
    const params = toParams({ a: '1', b: ['x', 'y'], c: null, d: undefined })
    expect(params.toString()).toBe('a=1&b=x&b=y&c=')
    expect(toQueryRecord(params)).toEqual({ a: '1', b: ['x', 'y'], c: '' })
  })

  it('strips a leading ? or #', () => {
    expect(toParams('?a=1').get('a')).toBe('1')
    expect(toParams('#a=1').get('a')).toBe('1')
  })

  it('does not mutate what it was given', () => {
    const given = new URLSearchParams('a=1')
    toParams(given).set('a', '2')
    expect(given.get('a')).toBe('1')
  })

  it('encodes a percent sign once and relaxes only , / :', () => {
    expect(serialize(new URLSearchParams([['a', '%2C'], ['b', 'x,y/z:(1)']]))).toBe('a=%252C&b=x,y/z:%281%29')
  })

  it('stringifies a router query the way serialize does, and reads it back', () => {
    const query = { a: ['x,y', 'z'], b: 'POLYGON((1 2,3 4))', c: '50%', d: '' }
    const text = urlQuery.stringifyQuery(query)
    expect(text).toBe('a=x,y&a=z&b=POLYGON%28%281+2,3+4%29%29&c=50%25&d=')
    expect(urlQuery.parseQuery(text)).toEqual(query)
  })

  it('knows a query-only navigation', () => {
    expect(isQueryOnlyChange({ path: '/a', hash: '#x' }, { path: '/a', hash: '#x' })).toBe(true)
    expect(isQueryOnlyChange({ path: '/b', hash: '' }, { path: '/a', hash: '' })).toBe(false)
  })

  it('has a budget of 8 KB', () => expect(urlBudget).toBe(8192))

  it('is generic over flag and selection too', () => {
    const s = defineUrlSchema({ expanded: flag(), sel: selection() })
    expect(s.read('expanded=1')).toEqual({ expanded: true, sel: undefined })
  })
})

// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fieldKey, isDefault } from './codecs'
import type { Codec, HistoryMode } from './codecs'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Fields = Record<string, Codec<any>>

export type UrlStateOf<F extends Fields> = { [K in keyof F]: F[K] extends Codec<infer T> ? T : never }

/** What a router calls its query: a value, several, or none. */
export type QueryRecord = Record<string, string | null | undefined | readonly (string | null)[]>

export type ParamsInput = URLSearchParams | string | QueryRecord

/** Total length of a URL in characters that a view may write; above it nothing is written. Servers and proxies commonly refuse request lines past 8 KB. */
export const urlBudget = 8192

export function toParams(input: ParamsInput = ''): URLSearchParams {
  if (input instanceof URLSearchParams) return new URLSearchParams(input)
  if (typeof input === 'string') return new URLSearchParams(input.replace(/^[?#]/, ''))
  const params = new URLSearchParams()
  for (const [name, value] of Object.entries(input)) {
    if (value === undefined) continue
    for (const item of Array.isArray(value) ? value : [value]) params.append(name, item ?? '')
  }
  return params
}

/** The query of a router location: one string, or a list when a name repeats. */
export function toQueryRecord(params: URLSearchParams): Record<string, string | string[]> {
  const record: Record<string, string | string[]> = {}
  for (const name of new Set(params.keys())) {
    const values = params.getAll(name)
    record[name] = values.length === 1 ? values[0]! : values
  }
  return record
}

/** The query string with `,` `/` `:` left readable, which RFC 3986 allows in a query. Parentheses stay encoded: a link in running text would lose a trailing `)`. */
export function serialize(params: URLSearchParams): string {
  return params.toString().replace(/%2C/g, ',').replace(/%2F/g, '/').replace(/%3A/g, ':')
}

/**
 * `parseQuery` and `stringifyQuery` for `createRouter`, so a router writes the query the way
 * `serialize` does and a link looks the same under a router and without one.
 */
export const urlQuery = {
  parseQuery: (search: string): Record<string, string | string[]> => toQueryRecord(toParams(search)),
  stringifyQuery(query: Record<string, unknown> | undefined): string {
    const params = new URLSearchParams()
    for (const [name, value] of Object.entries(query ?? {})) {
      if (value === undefined) continue
      for (const item of Array.isArray(value) ? value : [value]) params.append(name, item === null ? '' : String(item))
    }
    return serialize(params)
  },
}

/** For a router's `scrollBehavior`: a navigation that only changed the query, which must neither scroll nor jump to the anchor. */
export const isQueryOnlyChange = (to: { path: string; hash: string }, from: { path: string; hash: string }): boolean => to.path === from.path && to.hash === from.hash

export interface UrlDiff<F extends Fields> {
  changed: Array<keyof F & string>
  /** `push` when any changed field pushes, `replace` when all replace, undefined when nothing changed. */
  history: HistoryMode | undefined
}

export interface UrlSchema<F extends Fields> {
  readonly fields: F
  readonly prefix: string
  /** The parameter name of a field, with the prefix. */
  nameOf(key: keyof F & string): string
  defaults(): UrlStateOf<F>
  /** The typed state of a URL's query; missing and invalid parameters give the field's default. */
  read(input?: ParamsInput): UrlStateOf<F>
  /**
   * The query with `state` written into it. Fields not in `state` keep what `current` has and defaults are
   * left out. No parameter of `current` moves: the view's own are rewritten where they stand, new ones are
   * placed in schema order, and other parameters stay as they were.
   */
  write(state: Partial<UrlStateOf<F>>, current?: ParamsInput): URLSearchParams
  diff(before: UrlStateOf<F>, after: UrlStateOf<F>): UrlDiff<F>
  equal(a: UrlStateOf<F>, b: UrlStateOf<F>): boolean
  /** The same fields under names that start with `prefix`, for a webcomponent that shares the host's URL. */
  withPrefix(prefix: string): UrlSchema<F>
}

/**
 * The URL schema of a view: its parameters, each with a codec. Declare it next to the route, document
 * it there, and test it with `read` and `write` (docs/url-state.md).
 */
export function defineUrlSchema<F extends Fields>(fields: F, options: { prefix?: string } = {}): UrlSchema<F> {
  const prefix = options.prefix ?? ''
  const keys = Object.keys(fields) as Array<keyof F & string>
  const nameOf = (key: keyof F & string) => `${prefix}${key}`
  const names = new Set(keys.map(nameOf))

  const defaults = () => Object.fromEntries(keys.map((key) => [key, fields[key]!.default])) as UrlStateOf<F>

  function read(input?: ParamsInput) {
    const params = toParams(input)
    const state: Record<string, unknown> = {}
    for (const key of keys) {
      const codec = fields[key]!
      const values = params.getAll(nameOf(key))
      state[key] = (values.length ? codec.parse(values) : undefined) ?? codec.default
    }
    return state as UrlStateOf<F>
  }

  function write(state: Partial<UrlStateOf<F>>, current?: ParamsInput) {
    const from = toParams(current)
    const values = new Map<string, string[]>()
    for (const key of keys) {
      const codec = fields[key]!
      const name = nameOf(key)
      const given = key in state
      const value = state[key] ?? codec.default
      values.set(name, given ? (isDefault(codec, value) ? [] : codec.format(value)) : from.getAll(name))
    }
    // Parameters stay where they are: the view's own are rewritten in place, new ones go after their predecessor in the schema, and nothing else moves.
    const out: Array<[string, string]> = []
    const placed = new Set<string>()
    for (const [name, value] of from) {
      if (!names.has(name)) out.push([name, value])
      else if (!placed.has(name)) {
        placed.add(name)
        for (const item of values.get(name)!) out.push([name, item])
      }
    }
    keys.forEach((key, index) => {
      const name = nameOf(key)
      if (placed.has(name) || !values.get(name)!.length) return
      const present = (candidate: string) => out.some(([other]) => other === candidate)
      const before = keys.slice(0, index).map(nameOf).reverse().find(present)
      const after = keys.slice(index + 1).map(nameOf).find(present)
      let at = out.length
      if (before) at = out.map(([other]) => other).lastIndexOf(before) + 1
      else if (after) at = out.findIndex(([other]) => other === after)
      out.splice(at, 0, ...values.get(name)!.map((item): [string, string] => [name, item]))
      placed.add(name)
    })
    return new URLSearchParams(out)
  }

  function diff(before: UrlStateOf<F>, after: UrlStateOf<F>): UrlDiff<F> {
    const changed = keys.filter((key) => fieldKey(fields[key]!, before[key]) !== fieldKey(fields[key]!, after[key]))
    const history = changed.length ? (changed.some((key) => fields[key]!.history === 'push') ? 'push' : 'replace') : undefined
    return { changed, history }
  }

  return {
    fields,
    prefix,
    nameOf,
    defaults,
    read,
    write,
    diff,
    equal: (a, b) => diff(a, b).changed.length === 0,
    withPrefix: (next) => defineUrlSchema(fields, { prefix: next }),
  }
}

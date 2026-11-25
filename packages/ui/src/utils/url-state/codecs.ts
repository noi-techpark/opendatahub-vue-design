// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Codecs of the URL state (docs/adr/0002): how one query parameter reads into a typed value and
// writes back. Vue-free, so a webcomponent or a script can use them.

export type HistoryMode = 'push' | 'replace'

export interface Codec<T> {
  /** What the view shows when the parameter is absent or invalid; a value equal to it is never written. */
  readonly default: T
  /** `push` makes a change a history entry of its own, `replace` rewrites the current one. */
  readonly history: HistoryMode
  /** The values of the parameter in URL order, at least one; undefined when they are invalid. */
  parse(values: readonly string[]): T | undefined
  /** The values to write; none leaves the parameter out. */
  format(value: T): string[]
}

export interface CodecOptions<T> {
  default?: T
  history?: HistoryMode
}

export const fieldKey = <T>(codec: Codec<T>, value: T): string => JSON.stringify(codec.format(value))

export const isDefault = <T>(codec: Codec<T>, value: T): boolean => fieldKey(codec, value) === fieldKey(codec, codec.default)

const first = (values: readonly string[]): string => values[0] ?? ''

/** Decimal text of at most `digits` places, without trailing zeros. */
export const decimal = (value: number, digits: number): string => String(Number(value.toFixed(digits)))

const NUMBER = /^-?\d+(\.\d+)?$/
export const toNumber = (text: string): number | undefined => (NUMBER.test(text) ? Number(text) : undefined)

export interface TextOptions extends CodecOptions<string> {
  /** Longer text is invalid; 500 by default. */
  maxLength?: number
  /** The whole value must match. */
  pattern?: RegExp
}

/** Free text such as a search. Surrounding space is trimmed; an empty value is the empty string. */
export function text(options: TextOptions = {}): Codec<string> {
  const { maxLength = 500, pattern } = options
  return {
    default: options.default ?? '',
    history: options.history ?? 'replace',
    parse(values) {
      const value = first(values).trim()
      if (value.length > maxLength || (value && pattern && !pattern.test(value))) return undefined
      return value
    },
    format: (value) => [value.trim()],
  }
}

export interface IntOptions {
  min?: number
  max?: number
  history?: HistoryMode
}

/** A whole number; one outside `min` and `max` is invalid, not clamped, so a link never shows another page than it names. */
export function int(options: IntOptions & { default: number }): Codec<number>
export function int(options?: IntOptions & { default?: undefined }): Codec<number | undefined>
export function int(options: IntOptions & { default?: number } = {}): Codec<number | undefined> {
  const { min = Number.MIN_SAFE_INTEGER, max = Number.MAX_SAFE_INTEGER } = options
  return {
    default: options.default,
    history: options.history ?? 'push',
    parse(values) {
      const text = first(values)
      if (!/^-?\d{1,15}$/.test(text)) return undefined
      const value = Number(text)
      return value >= min && value <= max ? value : undefined
    },
    format: (value) => (value === undefined ? [] : [String(value)]),
  }
}

/** One of a fixed set, such as a sort order or a tab inside a view. Anything else is invalid. */
export function oneOf<const V extends string>(values: readonly V[], options: CodecOptions<V> & { default: V }): Codec<V>
export function oneOf<const V extends string>(values: readonly V[], options?: CodecOptions<V> & { default?: undefined }): Codec<V | undefined>
export function oneOf<const V extends string>(allowed: readonly V[], options: CodecOptions<V> = {}): Codec<V | undefined> {
  return {
    default: options.default,
    history: options.history ?? 'push',
    parse: (values) => allowed.find((candidate) => candidate === first(values)),
    format: (value) => (value === undefined ? [] : [value]),
  }
}

/** A switch that is off unless the parameter says `1`, `true` or is present empty; written `1`, or `0` when the default is on. */
export function flag(options: CodecOptions<boolean> = {}): Codec<boolean> {
  return {
    default: options.default ?? false,
    history: options.history ?? 'push',
    parse(values) {
      const value = first(values).toLowerCase()
      if (value === '' || value === '1' || value === 'true') return true
      if (value === '0' || value === 'false') return false
      return undefined
    },
    format: (value) => [value ? '1' : '0'],
  }
}

/** Yes, no or not chosen, written `true` and `false` (a search's `closed` and `geospatial`). */
export function triState(options: { history?: HistoryMode } = {}): Codec<boolean | undefined> {
  return {
    default: undefined,
    history: options.history ?? 'push',
    parse(values) {
      const value = first(values)
      return value === 'true' ? true : value === 'false' ? false : undefined
    },
    format: (value) => (value === undefined ? [] : [String(value)]),
  }
}

export interface ListOptions<I> {
  /** `comma` is one parameter, `a,b`; `repeat` is `a=1&a=2`, which a search's facets already use. Comma by default. */
  style?: 'comma' | 'repeat'
  /** More items are cut off; 100 by default. */
  max?: number
  default?: I[]
  history?: HistoryMode
}

const escapeItem = (item: string) => item.replace(/%/g, '%25').replace(/,/g, '%2C')
const unescapeItem = (item: string) => item.replace(/%2C/gi, ',').replace(/%25/g, '%')

/**
 * Several values of one codec, without repeats. Invalid items are dropped and the rest kept. In the
 * comma style `optional` tells "not set" (parameter absent) from an empty list (`layers=`), which is
 * how "every layer" differs from "no layer". The repeat style cannot write an empty list, so it takes
 * neither `optional` nor a default with items: a person could never empty it.
 */
export function list<I>(item: Codec<I>, options: ListOptions<I> & { optional: true }): Codec<I[] | undefined>
export function list<I>(item: Codec<I>, options?: ListOptions<I>): Codec<I[]>
export function list<I>(item: Codec<I>, options: ListOptions<I> & { optional?: boolean } = {}): Codec<I[] | undefined> {
  const { style = 'comma', max = 100 } = options
  if (style === 'repeat' && (options.optional || options.default?.length)) throw new Error("list: the repeat style cannot be optional or have a default with items, an empty list is not writable")
  const parseItems = (raws: string[]): I[] => {
    const seen = new Set<string>()
    const items: I[] = []
    for (const raw of raws) {
      const parsed = raw === '' ? undefined : item.parse([raw])
      if (parsed === undefined) continue
      const key = fieldKey(item, parsed)
      if (seen.has(key)) continue
      seen.add(key)
      items.push(parsed)
    }
    return items.slice(0, max)
  }
  const formatItems = (items: I[]): string[] => items.slice(0, max).flatMap((value) => item.format(value).slice(0, 1))
  return {
    default: options.optional ? undefined : (options.default ?? []),
    history: options.history ?? 'push',
    parse(values) {
      if (style === 'repeat') return parseItems(values.filter(Boolean))
      const raw = first(values)
      return parseItems(raw === '' ? [] : raw.split(',').map(unescapeItem))
    },
    format(value) {
      if (value === undefined) return []
      const raws = formatItems(value)
      return style === 'repeat' ? raws : [raws.map(escapeItem).join(',')]
    },
  }
}

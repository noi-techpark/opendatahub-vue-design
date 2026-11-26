// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, shallowRef } from 'vue'
import type { EffectScope } from 'vue'
import { int, oneOf, text } from './codecs'
import { defineUrlSchema, toParams, toQueryRecord } from './schema'
import type { QueryRecord } from './schema'
import { useUrlState } from './useUrlState'
import type { UrlRouter, UseUrlStateOptions } from './useUrlState'

const schema = defineUrlSchema({
  q: text(),
  tab: oneOf(['overview', 'data'], { default: 'overview' }),
  page: int({ min: 1, default: 1 }),
})

let scope: EffectScope | undefined
const scoped = <T>(make: () => T): T => {
  scope = effectScope()
  return scope.run(make)!
}

afterEach(() => {
  scope?.stop()
  scope = undefined
  vi.useRealTimers()
})

describe('on the page’s own URL', () => {
  const go = (url: string) => window.history.replaceState(null, '', url)
  const use = (options: UseUrlStateOptions = {}) => scoped(() => useUrlState(schema, options))

  beforeEach(() => {
    vi.useFakeTimers()
    go('/data?q=park&page=3&utm=x#section')
  })

  it('reads the state of the URL, with defaults', () => {
    const url = use()
    expect(url.state.value).toEqual({ q: 'park', tab: 'overview', page: 3 })
  })

  it('pushes a deliberate step at once, keeping unknown parameters and the fragment', () => {
    const before = window.history.length
    const url = use()
    url.set({ tab: 'data' })
    expect(window.location.search).toBe('?q=park&tab=data&page=3&utm=x')
    expect(window.location.hash).toBe('#section')
    expect(window.location.pathname).toBe('/data')
    expect(window.history.length).toBe(before + 1)
    expect(url.state.value.tab).toBe('data')
  })

  it('keeps the history state, which a host router stores its position in', () => {
    window.history.replaceState({ position: 4 }, '', '/data?q=park')
    use().set({ page: 2 })
    expect(window.history.state).toEqual({ position: 4 })
  })

  it('replaces a continuous change, once, after the debounce, and shows it in the state at once', () => {
    const before = window.history.length
    const url = use({ debounce: 100 })
    url.set({ q: 'p' })
    url.set({ q: 'pa' })
    url.set({ q: 'par' })
    expect(url.state.value.q).toBe('par')
    expect(window.location.search).toBe('?q=park&page=3&utm=x')
    vi.advanceTimersByTime(99)
    expect(window.location.search).toBe('?q=park&page=3&utm=x')
    vi.advanceTimersByTime(1)
    expect(window.location.search).toBe('?q=par&page=3&utm=x')
    expect(window.history.length).toBe(before)
  })

  it('writes what a debounce holds before it pushes, so the older entry keeps it', () => {
    const replace = vi.spyOn(window.history, 'replaceState')
    const push = vi.spyOn(window.history, 'pushState')
    const url = use()
    url.set({ q: 'new' })
    url.set({ page: 4 })
    expect(replace.mock.invocationCallOrder[0]!).toBeLessThan(push.mock.invocationCallOrder[0]!)
    expect(window.location.search).toBe('?q=new&page=4&utm=x')
    replace.mockRestore()
    push.mockRestore()
  })

  it('lets the caller choose the history for one change', () => {
    const push = vi.spyOn(window.history, 'pushState')
    const url = use()
    url.set({ q: 'submitted' }, { history: 'push' })
    expect(push).toHaveBeenCalledOnce()
    push.mockRestore()
  })

  it('writes nothing when nothing changes, and nothing for a change that only reaches the default', () => {
    const replace = vi.spyOn(window.history, 'replaceState')
    const push = vi.spyOn(window.history, 'pushState')
    const url = use()
    url.set({ page: 3, q: 'park' })
    vi.runAllTimers()
    expect(replace).not.toHaveBeenCalled()
    expect(push).not.toHaveBeenCalled()
    url.set({ page: 1 })
    expect(window.location.search).toBe('?q=park&utm=x')
    replace.mockRestore()
    push.mockRestore()
  })

  it('does not rewrite the URL when it starts', () => {
    go('/data?page=1&weird=%')
    use()
    vi.runAllTimers()
    expect(window.location.search).toBe('?page=1&weird=%')
  })

  it('resets fields to their defaults', () => {
    const url = use()
    url.reset(['page'])
    expect(window.location.search).toBe('?q=park&utm=x')
    url.reset()
    vi.runAllTimers()
    expect(window.location.search).toBe('?utm=x')
  })

  it('offers a field as a v-model ref', () => {
    const url = use()
    const page = url.model('page')
    page.value = 5
    expect(window.location.search).toContain('page=5')
    expect(page.value).toBe(5)
  })

  it('follows popstate and drops what it was holding', async () => {
    const url = use()
    url.set({ q: 'typed' })
    go('/data?q=back&page=2')
    window.dispatchEvent(new PopStateEvent('popstate'))
    await nextTick()
    expect(url.state.value).toEqual({ q: 'back', tab: 'overview', page: 2 })
    vi.runAllTimers()
    expect(window.location.search).toBe('?q=back&page=2')
  })

  it('does not write a replace into another path after the view was left', () => {
    const url = use()
    url.set({ q: 'late' })
    go('/elsewhere')
    url.flush()
    expect(window.location.search).toBe('')
  })

  it('writes what it holds when its scope ends', () => {
    const url = use({ debounce: 10_000 })
    url.set({ q: 'last' })
    scope?.stop()
    expect(window.location.search).toBe('?q=last&page=3&utm=x')
    expect(url.state.value.q).toBe('last')
  })

  it('refuses a write over the budget, says so, and keeps the URL', () => {
    const over = vi.fn()
    const url = use({ budget: 40, onOverflow: over })
    url.set({ q: 'x'.repeat(100) }, { history: 'push' })
    expect(url.overflow.value).toBe(true)
    expect(over).toHaveBeenCalledOnce()
    expect(window.location.search).toBe('?q=park&page=3&utm=x')
    url.set({ q: 'short' }, { history: 'push' })
    expect(url.overflow.value).toBe(false)
    expect(window.location.search).toContain('q=short')
  })

  it('writes a change that does not lengthen a URL that is already over the budget, and refuses one that does', () => {
    go(`/data?q=${'x'.repeat(100)}&page=3`)
    const url = use({ budget: 40 })
    url.set({ q: 'x'.repeat(120) }, { history: 'push' })
    expect(url.overflow.value).toBe(true)
    expect(window.location.search).toBe(`?q=${'x'.repeat(100)}&page=3`)
    url.set({ q: 'x'.repeat(60) }, { history: 'push' })
    expect(url.overflow.value).toBe(true)
    expect(window.location.search).toBe(`?q=${'x'.repeat(60)}&page=3`)
    url.set({ q: 'x'.repeat(60), page: 4 }, { history: 'push' })
    expect(window.location.search).toBe(`?q=${'x'.repeat(60)}&page=4`)
    url.set({ q: 'x'.repeat(61) }, { history: 'push' })
    expect(url.overflow.value).toBe(true)
    expect(window.location.search).toBe(`?q=${'x'.repeat(60)}&page=4`)
    url.set({ q: 'short' }, { history: 'push' })
    expect(url.overflow.value).toBe(false)
  })

  it('keeps saying overflow until the link fits, also when it fits by navigation', () => {
    go(`/data?q=${'x'.repeat(100)}`)
    const url = use({ budget: 40 })
    url.set({ q: 'x'.repeat(120) }, { history: 'push' })
    expect(url.overflow.value).toBe(true)
    go('/data?q=short')
    window.dispatchEvent(new PopStateEvent('popstate'))
    expect(url.overflow.value).toBe(false)
  })

  describe('with a prefix', () => {
    it('shares the host’s URL: its own parameters only, the host’s untouched', () => {
      go('/host?page=7&m1.page=2')
      const url = scoped(() => useUrlState(schema.withPrefix('m1.')))
      expect(url.state.value.page).toBe(2)
      url.set({ page: 3 })
      expect(window.location.search).toBe('?page=7&m1.page=3')
    })

    it('lets two instances with different prefixes see each other’s writes', async () => {
      go('/host')
      const a = scoped(() => useUrlState(schema.withPrefix('a.')))
      const b = scoped(() => useUrlState(schema.withPrefix('b.')))
      a.set({ page: 2 })
      b.set({ page: 3 })
      await nextTick()
      expect(new URLSearchParams(window.location.search).getAll('a.page').concat(new URLSearchParams(window.location.search).getAll('b.page'))).toEqual(['2', '3'])
      expect(a.state.value.page).toBe(2)
    })
  })
})

describe('with a router', () => {
  function fakeRouter(path: string, query: QueryRecord = {}, hash = '') {
    const current = shallowRef({ path, hash, query })
    const calls: Array<{ mode: 'push' | 'replace'; query: Record<string, string | string[]>; hash?: string }> = []
    const apply = (mode: 'push' | 'replace') => async (to: { query: Record<string, string | string[]>; hash?: string }) => {
      calls.push({ mode, ...to })
      await Promise.resolve()
      current.value = { path: current.value.path, hash: to.hash ?? '', query: to.query }
    }
    return { router: { currentRoute: current, push: apply('push'), replace: apply('replace') } satisfies UrlRouter, current, calls }
  }
  const settle = async () => {
    for (let i = 0; i < 6; i++) await Promise.resolve()
    await nextTick()
  }

  beforeEach(() => vi.useFakeTimers())

  it('reads route.query and pushes through router.push with the hash kept', async () => {
    const { router, calls, current } = fakeRouter('/data', { q: 'park', utm: 'x' }, '#top')
    const url = scoped(() => useUrlState(schema, { router }))
    expect(url.state.value.q).toBe('park')
    url.set({ tab: 'data' })
    await settle()
    expect(calls).toEqual([{ mode: 'push', query: { q: 'park', tab: 'data', utm: 'x' }, hash: '#top' }])
    expect(url.state.value.tab).toBe('data')
    expect(current.value.query).toEqual({ q: 'park', tab: 'data', utm: 'x' })
  })

  it('debounces a replace and keeps the typed value in the state meanwhile', async () => {
    const { router, calls } = fakeRouter('/data')
    const url = scoped(() => useUrlState(schema, { router, debounce: 100 }))
    url.set({ q: 'a' })
    url.set({ q: 'ab' })
    await settle()
    expect(calls).toEqual([])
    expect(url.state.value.q).toBe('ab')
    vi.advanceTimersByTime(100)
    await settle()
    expect(calls).toEqual([{ mode: 'replace', query: { q: 'ab' }, hash: '' }])
    expect(url.state.value.q).toBe('ab')
  })

  it('keeps a pushed change and the replace written before it, in order', async () => {
    const { router, calls, current } = fakeRouter('/data')
    const url = scoped(() => useUrlState(schema, { router }))
    url.set({ q: 'typed' })
    url.set({ page: 2 })
    await settle()
    expect(calls.map((call) => call.mode)).toEqual(['replace', 'push'])
    expect(current.value.query).toEqual({ q: 'typed', page: '2' })
  })

  it('drops what it holds when the route changes by another way', async () => {
    const { router, calls, current } = fakeRouter('/data', { q: 'one' })
    const url = scoped(() => useUrlState(schema, { router, debounce: 100 }))
    url.set({ q: 'typed' })
    current.value = { path: '/data', hash: '', query: { q: 'back' } }
    await settle()
    vi.advanceTimersByTime(500)
    await settle()
    expect(calls).toEqual([])
    expect(url.state.value.q).toBe('back')
  })

  it('does not write into a route the view was left for', async () => {
    const { router, calls, current } = fakeRouter('/data')
    const url = scoped(() => useUrlState(schema, { router, debounce: 100 }))
    url.set({ q: 'late' })
    current.value = { path: '/elsewhere', hash: '', query: {} }
    await settle()
    vi.advanceTimersByTime(500)
    await settle()
    expect(calls).toEqual([])
  })

  it('round-trips with the schema: what it writes it reads back', async () => {
    const { router } = fakeRouter('/data')
    const url = scoped(() => useUrlState(schema, { router }))
    url.set({ tab: 'data', page: 9 })
    await settle()
    expect(schema.read(toQueryRecord(toParams({ tab: 'data', page: '9' })))).toEqual(url.state.value)
  })
})

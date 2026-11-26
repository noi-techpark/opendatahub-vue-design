// @vitest-environment node
// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { afterEach, describe, expect, it, vi } from 'vitest'
import { effectScope, shallowRef } from 'vue'
import type { EffectScope } from 'vue'
import { int, text } from './codecs'
import { defineUrlSchema } from './schema'
import type { QueryRecord } from './schema'
import { useUrlState } from './useUrlState'
import type { UrlRouter } from './useUrlState'

const schema = defineUrlSchema({ q: text(), page: int({ min: 1, default: 1 }) })

let scope: EffectScope | undefined
afterEach(() => {
  scope?.stop()
  vi.useRealTimers()
})

describe('without a window', () => {
  it('has no window here', () => expect(typeof window).toBe('undefined'))

  it('tells a foreign parameter from its own and keeps a pending replace through it', async () => {
    vi.useFakeTimers()
    const current = shallowRef<{ path: string; hash: string; query: QueryRecord }>({ path: '/data', hash: '', query: { q: 'one' } })
    const calls: unknown[] = []
    const router: UrlRouter = {
      currentRoute: current,
      push: (to) => calls.push(['push', to.query]),
      replace: (to) => {
        calls.push(['replace', to.query])
        current.value = { path: '/data', hash: '', query: to.query }
      },
    }
    scope = effectScope()
    const url = scope.run(() => useUrlState(schema, { router, debounce: 50 }))!
    url.set({ q: 'typed' })
    current.value = { path: '/data', hash: '', query: { q: 'one', utm: 'x' } }
    expect(url.state.value.q).toBe('typed')
    await vi.advanceTimersByTimeAsync(100)
    expect(calls).toEqual([['replace', { q: 'typed', utm: 'x' }]])
  })

  it('drops a pending replace when the same parameter is changed from outside', async () => {
    vi.useFakeTimers()
    const current = shallowRef<{ path: string; hash: string; query: QueryRecord }>({ path: '/data', hash: '', query: { q: 'one' } })
    const calls: unknown[] = []
    const router: UrlRouter = { currentRoute: current, push: (to) => calls.push(to), replace: (to) => calls.push(to) }
    scope = effectScope()
    const url = scope.run(() => useUrlState(schema, { router, debounce: 50 }))!
    url.set({ q: 'typed' })
    current.value = { path: '/data', hash: '', query: { q: 'theirs' } }
    await vi.advanceTimersByTimeAsync(100)
    expect(calls).toEqual([])
    expect(url.state.value.q).toBe('theirs')
  })
})

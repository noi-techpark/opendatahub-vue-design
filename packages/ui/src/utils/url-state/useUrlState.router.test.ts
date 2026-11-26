// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { afterEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick } from 'vue'
import type { EffectScope } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import type { Router } from 'vue-router'
import { int, list, oneOf, text } from './codecs'
import { shape } from './geo'
import { mapUrlState } from './mapUrlState'
import { mapFields, mapNames } from './mapUrlState.fixture'
import type { MapFlyTarget } from './mapUrlState'
import { defineUrlSchema, isQueryOnlyChange, urlQuery } from './schema'
import { useUrlState } from './useUrlState'

const schema = defineUrlSchema({
  q: text(),
  tab: oneOf(['overview', 'data'], { default: 'overview' }),
  page: int({ min: 1, default: 1 }),
  tags: list(text()),
  shape: shape(),
})

const scopes: EffectScope[] = []
const scoped = <T>(make: () => T): T => {
  const scope = effectScope()
  scopes.push(scope)
  return scope.run(make)!
}
afterEach(() => {
  scopes.splice(0).forEach((scope) => scope.stop())
})

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const idle = async (router: Router) => {
  await router.isReady()
  await sleep(40)
  await nextTick()
}

async function setup(start: string, delay = 0) {
  const scrolls: Array<'scrolled' | 'kept'> = []
  const router = createRouter({
    history: createMemoryHistory(),
    ...urlQuery,
    routes: [
      { path: '/data', component: { render: () => null } },
      { path: '/other', component: { render: () => null } },
    ],
    scrollBehavior: (to, from) => {
      if (isQueryOnlyChange(to, from)) {
        scrolls.push('kept')
        return false
      }
      scrolls.push('scrolled')
      return { top: 0 }
    },
  })
  if (delay) router.beforeEach(() => sleep(delay).then(() => true))
  await router.push(start)
  return { router, scrolls }
}

describe('with the real vue-router', () => {
  it('keeps both changes when a second set comes while a push is still navigating', async () => {
    const { router } = await setup('/data', 30)
    const url = scoped(() => useUrlState(schema, { router, debounce: 10 }))
    url.set({ tab: 'data' })
    url.set({ page: 4 })
    expect(url.state.value).toMatchObject({ tab: 'data', page: 4 })
    await sleep(150)
    expect(router.currentRoute.value.query).toEqual({ tab: 'data', page: '4' })
    expect(url.state.value).toMatchObject({ tab: 'data', page: 4 })
  })

  it('keeps every one of several pushes of one field under a slow guard, and what is typed after them', async () => {
    const { router } = await setup('/data', 25)
    const url = scoped(() => useUrlState(schema, { router, debounce: 10 }))
    for (const page of [2, 3, 4, 5]) url.set({ page })
    expect(url.state.value.page).toBe(5)
    await sleep(60)
    url.set({ q: 'typed' })
    await sleep(400)
    expect(router.currentRoute.value.query).toEqual({ page: '5', q: 'typed' })
    expect(url.state.value).toMatchObject({ page: 5, q: 'typed' })
  })

  it('keeps typing that goes on while pushes of the same field land', async () => {
    const { router } = await setup('/data', 20)
    const url = scoped(() => useUrlState(schema, { router, debounce: 5 }))
    url.set({ page: 2 })
    url.set({ q: 'a' })
    url.set({ page: 3 })
    await sleep(30)
    url.set({ q: 'ab' })
    url.set({ page: 4 })
    await sleep(30)
    url.set({ q: 'abc' })
    await sleep(400)
    expect(router.currentRoute.value.query).toEqual({ page: '4', q: 'abc' })
    expect(url.state.value).toMatchObject({ page: 4, q: 'abc' })
  })

  it('shows a typed value while a slower push of another field lands, then writes it', async () => {
    const { router } = await setup('/data', 30)
    const url = scoped(() => useUrlState(schema, { router, debounce: 10 }))
    url.set({ page: 2 })
    url.set({ q: 'abc' })
    expect(url.state.value).toMatchObject({ page: 2, q: 'abc' })
    await sleep(200)
    expect(router.currentRoute.value.query).toEqual({ page: '2', q: 'abc' })
  })

  it('writes the full schema-ordered query without reordering the others’ parameters', async () => {
    const { router } = await setup('/data?utm=1&q=x&ref=a')
    const url = scoped(() => useUrlState(schema, { router }))
    url.set({ page: 3 })
    await idle(router)
    expect(router.currentRoute.value.fullPath).toBe('/data?utm=1&q=x&page=3&ref=a')
  })

  it('round-trips a shape and comma items through the router’s encoding', async () => {
    const { router } = await setup('/data')
    const url = scoped(() => useUrlState(schema, { router }))
    const area = schema.read('shape=POLYGON((11 46,12 46,12 47,11 47,11 46))').shape
    url.set({ shape: area, tags: ['a,b', '50%', 'c d'] })
    await idle(router)
    const fullPath = router.currentRoute.value.fullPath
    expect(fullPath).toContain('shape=POLYGON%28%2811+46,12+46,12+47,11+47,11+46%29%29')
    const fresh = await setup(fullPath)
    const reopened = scoped(() => useUrlState(schema, { router: fresh.router }))
    expect(reopened.state.value).toEqual(url.state.value)
    expect(reopened.state.value.tags).toEqual(['a,b', '50%', 'c d'])
  })

  it('never re-scrolls for a write of the query, and keeps the hash', async () => {
    const { router, scrolls } = await setup('/data#section')
    scrolls.length = 0
    const url = scoped(() => useUrlState(schema, { router, debounce: 5 }))
    url.set({ page: 2 })
    url.set({ q: 'typed' })
    await idle(router)
    expect(router.currentRoute.value.hash).toBe('#section')
    expect(scrolls.length).toBeGreaterThan(0)
    expect(scrolls.every((entry) => entry === 'kept')).toBe(true)
  })

  it('keeps a pending replace when someone else changes another parameter of the route', async () => {
    const { router } = await setup('/data?q=one')
    const url = scoped(() => useUrlState(schema, { router, debounce: 40 }))
    url.set({ q: 'typed' })
    await router.replace({ query: { ...router.currentRoute.value.query, utm: 'x' } })
    expect(url.state.value.q).toBe('typed')
    await sleep(120)
    expect(router.currentRoute.value.query).toEqual({ q: 'typed', utm: 'x' })
  })

  it('drops a pending replace when someone else changes the same parameter', async () => {
    const { router } = await setup('/data?q=one')
    const url = scoped(() => useUrlState(schema, { router, debounce: 40 }))
    url.set({ q: 'typed' })
    await router.replace({ query: { q: 'theirs' } })
    await sleep(120)
    expect(router.currentRoute.value.query).toEqual({ q: 'theirs' })
    expect(url.state.value.q).toBe('theirs')
  })

  it('does not write into a route the view was left for', async () => {
    const { router } = await setup('/data')
    const url = scoped(() => useUrlState(schema, { router, debounce: 30 }))
    url.set({ q: 'late' })
    await router.push('/other')
    await sleep(100)
    expect(router.currentRoute.value.fullPath).toBe('/other')
  })

  it('follows Back and Forward after typing, and the typed value is not written over them', async () => {
    const { router } = await setup('/data')
    const url = scoped(() => useUrlState(schema, { router, debounce: 10 }))
    url.set({ page: 2 })
    await idle(router)
    url.set({ q: 'typed' })
    await idle(router)
    expect(router.currentRoute.value.query).toEqual({ page: '2', q: 'typed' })
    router.back()
    await idle(router)
    expect(url.state.value.page).toBe(1)
    router.forward()
    await idle(router)
    expect(url.state.value).toMatchObject({ page: 2, q: 'typed' })
    url.set({ page: 3 })
    await idle(router)
    expect(router.currentRoute.value.query).toEqual({ page: '3', q: 'typed' })
  })

  it('clears what it remembers having written, so a later outside change to the same value is not mistaken for its own', async () => {
    const { router } = await setup('/data')
    const url = scoped(() => useUrlState(schema, { router, debounce: 10 }))
    url.set({ q: 'abc' })
    await idle(router)
    url.set({ q: 'abcd' })
    await router.replace({ query: { q: 'abcd' } })
    await router.replace({ query: { q: 'zzz' } })
    url.set({ q: 'abcd' }, { history: 'replace' })
    await router.replace({ query: { q: 'abcd', x: '1' } })
    await sleep(60)
    expect(router.currentRoute.value.query.q).toBe('abcd')
    expect(url.state.value.q).toBe('abcd')
  })

  describe('two instances on one route', () => {
    it('both reach the URL: a list’s page and a map’s view', async () => {
      const { router } = await setup('/data', 20)
      const list = scoped(() => useUrlState(schema, { router, debounce: 10 }))
      const map = scoped(() => useUrlState(defineUrlSchema({ ...mapFields }), { router, debounce: 10 }))
      list.set({ page: 2 })
      map.set({ sel: { layer: 'a', id: '1' } })
      await sleep(200)
      expect(router.currentRoute.value.query).toEqual({ page: '2', sel: 'a:1' })
      list.set({ q: 'x' })
      map.set({ layers: ['a'] })
      await sleep(200)
      expect(router.currentRoute.value.query).toEqual({ page: '2', sel: 'a:1', q: 'x', layers: 'a' })
    })

    it('a push by the list writes the map’s waiting pan into the older entry first', async () => {
      const { router } = await setup('/data', 10)
      const mapSchema = defineUrlSchema({ ...mapFields })
      const listUrl = scoped(() => useUrlState(schema, { router, debounce: 10 }))
      const mapUrl = scoped(() => useUrlState(mapSchema, { router, debounce: 1000 }))
      mapUrl.set({ map: { zoom: 12, center: [11.35, 46.5] } })
      listUrl.set({ page: 2 })
      await sleep(150)
      expect(router.currentRoute.value.query).toEqual({ map: '12/46.5/11.35', page: '2' })
      router.back()
      await sleep(60)
      expect(router.currentRoute.value.query).toEqual({ map: '12/46.5/11.35' })
    })

    describe('under a guard that waits', () => {
      const bound = (fit = false) =>
        scoped(() => {
          const url = useUrlState(defineUrlSchema({ ...mapFields }), { router: routerRef!, debounce: 10 })
          const flyTo = vi.fn()
          const binding = mapUrlState(url, { fields: mapNames, allLayers: () => ['a'], fit })
          binding.follow({ value: { flyTo } as MapFlyTarget } as never)
          return { binding, flyTo }
        })
      let routerRef: Router | undefined
      const view = (zoom: number, center: [number, number]) => ({ center, zoom, bounds: [0, 0, 1, 1] as [number, number, number, number], selected: undefined, layers: ['a'] })

      it('does not fly the map back when its own earlier write lands after a newer view was reported', async () => {
        const { router } = await setup('/data?map=12/46.5/11.3', 60)
        routerRef = router
        const { binding, flyTo } = bound()
        binding.onState(view(12, [11.4, 46.6]))
        await sleep(55)
        binding.onState(view(12, [11.5, 46.7]))
        await sleep(300)
        expect(router.currentRoute.value.query.map).toBe('12/46.7/11.5')
        expect(flyTo).not.toHaveBeenCalled()
      })

      it('does not fly to the baseline when a selection and its clear land one after the other', async () => {
        const { router } = await setup('/data', 60)
        routerRef = router
        const { binding, flyTo } = bound(true)
        binding.onState(view(9, [11.2, 46.4]))
        binding.selected.value = 'a:a1'
        await sleep(10)
        binding.selected.value = undefined
        await sleep(300)
        expect(router.currentRoute.value.query.sel).toBeUndefined()
        expect(flyTo).not.toHaveBeenCalled()
      })
    })

    it('a view change by the list does not fly the map back', async () => {
      const { router } = await setup('/data?map=12/46.4983/11.3548')
      const mapSchema = defineUrlSchema({ ...mapFields })
      const listUrl = scoped(() => useUrlState(schema, { router, debounce: 10 }))
      const flyTo = vi.fn()
      const binding = scoped(() => {
        const url = useUrlState(mapSchema, { router, debounce: 40 })
        const binding = mapUrlState(url, { fields: mapNames, allLayers: () => ['a'] })
        binding.follow({ value: { flyTo } as MapFlyTarget } as never)
        return binding
      })
      binding.onState({ center: [11.3548, 46.4983], zoom: 12, bounds: [0, 0, 1, 1], selected: undefined, layers: ['a'] })
      binding.onState({ center: [11.2, 46.4], zoom: 13, bounds: [0, 0, 1, 1], selected: undefined, layers: ['a'] })
      listUrl.set({ page: 2 })
      await sleep(200)
      expect(router.currentRoute.value.query.map).toBe('13/46.4/11.2')
      expect(router.currentRoute.value.query.page).toBe('2')
      expect(flyTo).not.toHaveBeenCalled()
    })
  })
})

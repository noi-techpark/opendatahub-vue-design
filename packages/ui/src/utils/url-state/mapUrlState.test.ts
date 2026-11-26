// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'
import type { EffectScope } from 'vue'
import type { MapStateEvent } from '../maps/contract'
import { oneOf } from './codecs'
import { mapUrlFields } from './mapFields'
import { mapUrlState } from './mapUrlState'
import type { MapFlyTarget } from './mapUrlState'
import { defineUrlSchema } from './schema'
import { useUrlState } from './useUrlState'

const schema = defineUrlSchema({ ...mapUrlFields(), tab: oneOf(['map', 'list'], { default: 'map' }) })
const ids = ['acc', 'park', 'bike']

let scope: EffectScope | undefined
const go = (url: string) => window.history.replaceState(null, '', url)

function setup(url: string, allLayers: (() => readonly string[]) | undefined = () => ids, fit = false) {
  go(url)
  scope = effectScope()
  return scope.run(() => {
    const state = useUrlState(schema, { debounce: 50 })
    return { state, map: mapUrlState(state, { allLayers, fit }) }
  })!
}

const event = (patch: Partial<MapStateEvent> = {}): MapStateEvent => ({ center: [11.3548, 46.4983], zoom: 12, bounds: [10, 46, 12, 47], selected: undefined, layers: ids, ...patch })

beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  scope?.stop()
  vi.useRealTimers()
})

describe('mapUrlState', () => {
  it('gives the start view, the visible layers and the selection of the link', () => {
    const { map } = setup('/v?layers=acc,park&map=14/46.4983/11.3548&sel=acc:acc-7')
    expect(map.initial).toEqual({ center: [11.3548, 46.4983], zoom: 14 })
    expect(map.visible.value).toEqual(['acc', 'park'])
    expect(map.selected.value).toBe('acc:acc-7')
  })

  it('has no start view and shows every layer when the link says nothing', () => {
    const { map } = setup('/v')
    expect(map.initial).toEqual({})
    expect(map.visible.value).toBeUndefined()
    expect(map.selected.value).toBeUndefined()
  })

  it('ignores layer ids the map does not have', () => {
    const { map } = setup('/v?layers=acc,gone')
    expect(map.visible.value).toEqual(['acc'])
  })

  it('writes the view from the state event after the debounce, replacing', () => {
    const replace = vi.spyOn(window.history, 'replaceState')
    const { map } = setup('/v?other=1')
    map.onState(event())
    vi.advanceTimersByTime(50)
    expect(window.location.search).toBe('?other=1')
    replace.mockClear()
    map.onState(event({ zoom: 12.004, center: [11.35481234, 46.49831234] }))
    vi.advanceTimersByTime(50)
    expect(window.location.search).toBe('?other=1&map=12/46.49831/11.35481')
    expect(replace).toHaveBeenCalledOnce()
    replace.mockRestore()
  })

  it('does not write the view a fitted map first reports on a bare URL', () => {
    const { map } = setup('/v')
    const replace = vi.spyOn(window.history, 'replaceState')
    map.onState(event())
    vi.advanceTimersByTime(500)
    expect(window.location.search).toBe('')
    expect(replace).not.toHaveBeenCalled()
    map.onState(event({ zoom: 14 }))
    vi.advanceTimersByTime(50)
    expect(window.location.search).toBe('?map=14/46.4983/11.3548')
    replace.mockRestore()
  })

  describe('the baseline of a map on a bare URL', () => {
    const instance = (lng: number, lat: number, zoom: number) => ({ getCenter: () => ({ lng, lat }), getZoom: () => zoom })

    it('is the view the map starts at, so a first pan is written', () => {
      const { map } = setup('/v')
      map.onReady(instance(0, 0, 1))
      map.onState(event({ center: [11.2, 46.4], zoom: 9 }))
      vi.advanceTimersByTime(50)
      expect(window.location.search).toBe('?map=9/46.4/11.2')
    })

    it('does not write the start view itself when it is reported again', () => {
      const { map } = setup('/v')
      map.onReady(instance(11.2, 46.4, 9))
      map.onState(event({ center: [11.2, 46.4], zoom: 9 }))
      vi.advanceTimersByTime(500)
      expect(window.location.search).toBe('')
    })

    it('is the first reported view when the map frames itself, whatever it started at', () => {
      const { map } = setup('/v', () => ids, true)
      map.onReady(instance(0, 0, 1))
      map.onState(event({ center: [11.2, 46.4], zoom: 9 }))
      vi.advanceTimersByTime(500)
      expect(window.location.search).toBe('')
      map.onState(event({ center: [11.5, 46.6], zoom: 12 }))
      vi.advanceTimersByTime(50)
      expect(window.location.search).toBe('?map=12/46.6/11.5')
    })

    it('does not exist when the URL already has a view', () => {
      const { map } = setup('/v?map=12/46.5/11.3')
      map.onReady(instance(0, 0, 1))
      map.onState(event({ center: [11.5, 46.6], zoom: 12 }))
      vi.advanceTimersByTime(50)
      expect(window.location.search).toBe('?map=12/46.6/11.5')
    })
  })

  it('writes the same view once: a state event a pixel away changes nothing', () => {
    const { map } = setup('/v?map=12/46.49831/11.35481')
    const replace = vi.spyOn(window.history, 'replaceState')
    map.onState(event({ center: [11.3548100001, 46.4983100001] }))
    vi.advanceTimersByTime(500)
    expect(replace).not.toHaveBeenCalled()
    replace.mockRestore()
  })

  it('pushes a selection, and clears it', () => {
    const push = vi.spyOn(window.history, 'pushState')
    const { map } = setup('/v')
    map.selected.value = 'park:p-12'
    expect(window.location.search).toBe('?sel=park:p-12')
    expect(push).toHaveBeenCalledOnce()
    map.selected.value = undefined
    expect(window.location.search).toBe('')
    push.mockRestore()
  })

  it('writes the layers that are on, and nothing when every layer is on', () => {
    const { map } = setup('/v')
    map.visible.value = ['bike']
    vi.advanceTimersByTime(50)
    expect(window.location.search).toBe('?layers=bike')
    map.visible.value = ['bike', 'acc', 'park']
    vi.advanceTimersByTime(50)
    expect(window.location.search).toBe('')
    map.visible.value = []
    vi.advanceTimersByTime(50)
    expect(window.location.search).toBe('?layers=')
  })

  it('writes the list as given when it does not know every layer', () => {
    const { map } = setup('/v', undefined)
    map.visible.value = ['a', 'b']
    vi.advanceTimersByTime(50)
    expect(window.location.search).toBe('?layers=a,b')
  })

  describe('follow', () => {
    const target = () => {
      const flyTo = vi.fn<MapFlyTarget['flyTo']>()
      return { flyTo, ref: ref<MapFlyTarget>({ flyTo }) }
    }

    it('moves the map when the link changes the view', async () => {
      const { map, state } = setup('/v?map=12/46.4983/11.3548')
      const { flyTo, ref: handle } = target()
      map.follow(handle)
      state.set({ map: { zoom: 9, center: [11.1, 46.6] } })
      await nextTick()
      expect(flyTo).toHaveBeenCalledWith({ center: [11.1, 46.6], zoom: 9 })
    })

    it('does not move a map for the view the map itself reported', async () => {
      const { map } = setup('/v')
      const { flyTo, ref: handle } = target()
      map.follow(handle)
      map.onState(event())
      await nextTick()
      vi.advanceTimersByTime(100)
      await nextTick()
      expect(flyTo).not.toHaveBeenCalled()
    })

    it('follows back and forward', async () => {
      const { map, state } = setup('/v?map=12/46.4983/11.3548')
      const { flyTo, ref: handle } = target()
      map.follow(handle)
      go('/v?map=7/46.7/11.9')
      window.dispatchEvent(new PopStateEvent('popstate'))
      await nextTick()
      expect(flyTo).toHaveBeenCalledWith({ center: [11.9, 46.7], zoom: 7 })
      expect(state.state.value.map?.zoom).toBe(7)
    })
  })
})

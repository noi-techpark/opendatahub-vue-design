// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'
import type { EffectScope } from 'vue'
import type { MapErrorEvent, MapStateEvent } from '../maps/contract'
import { oneOf } from './codecs'
import { layerIds, mapView, selection } from './geo'
import { mapUrlState } from './mapUrlState'
import type { MapFlyTarget, MapUrlOptions } from './mapUrlState'
import { mapFields, mapNames } from './mapUrlState.fixture'
import { defineUrlSchema } from './schema'
import { useUrlState } from './useUrlState'

const schema = defineUrlSchema({ ...mapFields, tab: oneOf(['map', 'list'], { default: 'map' }) })
const ids = ['acc', 'park', 'bike']

let scope: EffectScope | undefined
const go = (url: string) => window.history.replaceState(null, '', url)

function setup(url: string, allLayers: (() => readonly string[]) | undefined = () => ids, fit = false, budget?: number) {
  go(url)
  scope = effectScope()
  return scope.run(() => {
    const state = useUrlState(schema, { debounce: 50, budget })
    return { state, map: mapUrlState(state, { fields: mapNames, allLayers, fit }) }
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

    it('with fit, keeps the first reported view as the baseline: later events for it, a selection among them, write nothing', () => {
      const { map } = setup('/v', () => ids, true)
      map.onReady(instance(0, 0, 1))
      map.onState(event({ center: [11.2, 46.4], zoom: 9 }))
      map.selected.value = 'park:p-1'
      map.onState(event({ center: [11.2, 46.4], zoom: 9, selected: 'park:p-1' }))
      map.visible.value = ['park']
      map.onState(event({ center: [11.2, 46.4], zoom: 9, layers: ['park'] }))
      vi.advanceTimersByTime(500)
      expect(window.location.search).toBe('?layers=park&sel=park:p-1')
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

  describe('a selection the map did not find', () => {
    const notFound = (message: string): MapErrorEvent => ({ code: 'selection-not-found', message })

    it('is dropped by replacing the entry, not by pushing one Back would land on again', () => {
      const push = vi.spyOn(window.history, 'pushState')
      const replace = vi.spyOn(window.history, 'replaceState')
      const { map } = setup('/v?sel=park:ghost')
      replace.mockClear()
      map.onError(notFound('park:ghost'))
      map.selected.value = undefined
      expect(window.location.search).toBe('?sel=park:ghost')
      vi.advanceTimersByTime(50)
      expect(window.location.search).toBe('')
      expect(push).not.toHaveBeenCalled()
      expect(replace).toHaveBeenCalledOnce()
      push.mockRestore()
      replace.mockRestore()
    })

    it('does not turn a later clear by the person into a replace', () => {
      const push = vi.spyOn(window.history, 'pushState')
      const { map } = setup('/v?sel=park:ghost')
      map.onError(notFound('park:ghost'))
      map.selected.value = 'park:p-1'
      map.selected.value = undefined
      expect(push).toHaveBeenCalledTimes(2)
      push.mockRestore()
    })

    it('ignores errors of another kind or about another selection', () => {
      const push = vi.spyOn(window.history, 'pushState')
      const { map } = setup('/v?sel=park:p-1')
      map.onError({ code: 'layer-failed', message: 'park:p-1' })
      map.onError(notFound('park:other'))
      map.selected.value = undefined
      expect(push).toHaveBeenCalledOnce()
      push.mockRestore()
    })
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
      state.set({ map: { zoom: 9, center: [11.1, 46.6] } }, { history: 'push' })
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

    it('does not write the view the map reports while it flies to the one of the link', async () => {
      const { map, state } = setup('/v?map=12/46.4983/11.3548')
      const { flyTo, ref: handle } = target()
      map.follow(handle)
      map.onState(event())
      go('/v?map=7/46.7/11.9')
      window.dispatchEvent(new PopStateEvent('popstate'))
      await nextTick()
      expect(flyTo).toHaveBeenCalledOnce()
      const replace = vi.spyOn(window.history, 'replaceState')
      map.onState(event())
      vi.advanceTimersByTime(500)
      expect(replace).not.toHaveBeenCalled()
      map.onState(event({ center: [11.9, 46.7], zoom: 7 }))
      vi.advanceTimersByTime(500)
      expect(replace).not.toHaveBeenCalled()
      expect(window.location.search).toBe('?map=7/46.7/11.9')
      expect(state.state.value.map?.zoom).toBe(7)
      replace.mockRestore()
    })

    it('writes the map\'s views again once the flight window passed without reaching the target', async () => {
      const { map } = setup('/v?map=12/46.4983/11.3548')
      const { ref: handle } = target()
      map.follow(handle)
      go('/v?map=7/46.7/11.9')
      window.dispatchEvent(new PopStateEvent('popstate'))
      await nextTick()
      vi.advanceTimersByTime(1500)
      map.onState(event({ center: [11.5, 46.6], zoom: 8 }))
      vi.advanceTimersByTime(50)
      expect(window.location.search).toBe('?map=8/46.6/11.5')
    })

    it('writes the view the person made during a flight that never reached its target, once the window ends', async () => {
      const { map } = setup('/v?map=12/46.4983/11.3548')
      const { ref: handle } = target()
      map.follow(handle)
      go('/v?map=7/46.7/11.9')
      window.dispatchEvent(new PopStateEvent('popstate'))
      await nextTick()
      vi.advanceTimersByTime(300)
      map.onState(event({ center: [11.6, 46.65], zoom: 9 }))
      vi.advanceTimersByTime(300)
      expect(window.location.search).toBe('?map=7/46.7/11.9')
      vi.advanceTimersByTime(1500)
      expect(window.location.search).toBe('?map=9/46.65/11.6')
    })

    it('writes nothing of a view dropped during a flight that reached its target', async () => {
      const { map } = setup('/v?map=12/46.4983/11.3548')
      const { ref: handle } = target()
      map.follow(handle)
      go('/v?map=7/46.7/11.9')
      window.dispatchEvent(new PopStateEvent('popstate'))
      await nextTick()
      map.onState(event())
      map.onState(event({ center: [11.9, 46.7], zoom: 7 }))
      vi.advanceTimersByTime(3000)
      expect(window.location.search).toBe('?map=7/46.7/11.9')
    })

    describe('a pan whose write is refused over the budget', () => {
      it('does not fly the map back to the baseline of a bare URL', async () => {
        const { map, state } = setup(`/v?other=${'x'.repeat(40)}`, () => ids, true, 60)
        const { flyTo, ref: handle } = target()
        map.follow(handle)
        map.onState(event({ center: [11.2, 46.4], zoom: 9 }))
        map.onState(event({ center: [11.5, 46.6], zoom: 12 }))
        vi.advanceTimersByTime(500)
        await nextTick()
        expect(state.overflow.value).toBe(true)
        expect(window.location.search).toBe(`?other=${'x'.repeat(40)}`)
        expect(flyTo).not.toHaveBeenCalled()
      })

      it('does not fly the map back to the view the URL has', async () => {
        const { map, state } = setup('/v?map=9/46.4/11.2', () => ids, false, 24)
        const { flyTo, ref: handle } = target()
        map.follow(handle)
        map.onState(event({ center: [11.2, 46.4], zoom: 9 }))
        map.onState(event({ center: [11.123456, 46.123456], zoom: 14 }))
        vi.advanceTimersByTime(500)
        await nextTick()
        expect(state.overflow.value).toBe(true)
        expect(window.location.search).toBe('?map=9/46.4/11.2')
        expect(flyTo).not.toHaveBeenCalled()
      })
    })

    it('remembers only its last 16 writes as its own', async () => {
      const filler = `?other=${'x'.repeat(40)}`
      const { map } = setup(`/v${filler}`, () => ids, true, 55)
      const { flyTo, ref: handle } = target()
      map.follow(handle)
      map.onState(event({ center: [11, 46.4], zoom: 9 }))
      for (let i = 1; i <= 20; i++) map.onState(event({ center: [11 + i / 10, 46.4], zoom: 9 }))
      vi.advanceTimersByTime(500)
      expect(window.location.search).toBe(filler)
      go(`/v${filler}&map=9/46.4/11.1`)
      window.dispatchEvent(new PopStateEvent('popstate'))
      await nextTick()
      expect(flyTo).toHaveBeenCalledWith({ center: [11.1, 46.4], zoom: 9 })
    })

    it('flies back to the baseline when Back leaves a selection made a moment before, whose ease is still running', async () => {
      const { map } = setup('/v', () => ids, true)
      const { flyTo, ref: handle } = target()
      map.follow(handle)
      map.onState(event({ center: [11.2, 46.4], zoom: 9 }))
      map.selected.value = 'park:p-1'
      await nextTick()
      expect(flyTo).not.toHaveBeenCalled()
      go('/v')
      window.dispatchEvent(new PopStateEvent('popstate'))
      await nextTick()
      expect(flyTo).toHaveBeenCalledWith({ center: [11.2, 46.4], zoom: 9 })
      map.onState(event({ center: [11.4, 46.5], zoom: 9 }))
      map.onState(event({ center: [11.2, 46.4], zoom: 9 }))
      vi.advanceTimersByTime(3000)
      expect(window.location.search).toBe('')
    })

    it('does not take a selection it made itself for a navigation, also when it comes back by Forward', async () => {
      const { map } = setup('/v', () => ids, true)
      const { flyTo, ref: handle } = target()
      map.follow(handle)
      map.onState(event({ center: [11.2, 46.4], zoom: 9 }))
      map.selected.value = 'park:p-1'
      await nextTick()
      go('/v')
      window.dispatchEvent(new PopStateEvent('popstate'))
      await nextTick()
      flyTo.mockClear()
      go('/v?sel=park:p-1')
      window.dispatchEvent(new PopStateEvent('popstate'))
      await nextTick()
      expect(flyTo).not.toHaveBeenCalled()
    })

    it('flies back to the baseline view when the link loses its map, and writes nothing for it', async () => {
      const { map } = setup('/v', () => ids, true)
      const { flyTo, ref: handle } = target()
      map.follow(handle)
      map.onState(event({ center: [11.2, 46.4], zoom: 9 }))
      map.onState(event({ center: [11.5, 46.6], zoom: 12 }))
      vi.advanceTimersByTime(50)
      expect(window.location.search).toBe('?map=12/46.6/11.5')
      await nextTick()
      go('/v')
      window.dispatchEvent(new PopStateEvent('popstate'))
      await nextTick()
      expect(flyTo).toHaveBeenCalledWith({ center: [11.2, 46.4], zoom: 9 })
      map.onState(event({ center: [11.2, 46.4], zoom: 9 }))
      vi.advanceTimersByTime(500)
      expect(window.location.search).toBe('')
    })

    it('leaves the map where it is, and unwritten, when the link loses a map it was opened with', async () => {
      const { map } = setup('/v?map=12/46.4983/11.3548')
      const { flyTo, ref: handle } = target()
      map.follow(handle)
      map.onState(event())
      go('/v')
      window.dispatchEvent(new PopStateEvent('popstate'))
      await nextTick()
      expect(flyTo).not.toHaveBeenCalled()
      map.onState(event())
      vi.advanceTimersByTime(500)
      expect(window.location.search).toBe('')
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

  it('rejects duplicate field names in development', () => {
    const state = useUrlState(schema)
    expect(() => mapUrlState(state as never, { fields: { ...mapNames, view: mapNames.layers } })).toThrow('Map URL fields must have distinct names')
  })

  describe('names are the caller\'s', () => {
    const named = defineUrlSchema({ lyr: layerIds(), v: mapView(), pick: selection() })

    function setupNamed(url: string) {
      go(url)
      scope = effectScope()
      return scope.run(() => {
        const state = useUrlState(named, { debounce: 50 })
        return { state, map: mapUrlState(state, { fields: { layers: 'lyr', view: 'v', selection: 'pick' }, allLayers: () => ids }) }
      })!
    }

    it('reads the layers, the view and the selection from the fields it is given', () => {
      const { map } = setupNamed('/v?lyr=acc,park&v=14/46.4983/11.3548&pick=acc:acc-7&layers=bike&map=5/1/1&sel=bike:x')
      expect(map.initial).toEqual({ center: [11.3548, 46.4983], zoom: 14 })
      expect(map.visible.value).toEqual(['acc', 'park'])
      expect(map.selected.value).toBe('acc:acc-7')
    })

    it('writes only the fields it is given', () => {
      const { map } = setupNamed('/v?layers=keep&map=keep&sel=keep')
      map.visible.value = ['acc']
      map.selected.value = 'park:p1'
      map.onState(event())
      map.onState(event({ zoom: 14 }))
      vi.advanceTimersByTime(500)
      const params = new URLSearchParams(window.location.search)
      expect([...params.keys()].sort()).toEqual(['layers', 'lyr', 'map', 'pick', 'sel', 'v'])
      expect(params.get('lyr')).toBe('acc')
      expect(params.get('pick')).toBe('park:p1')
      expect(params.get('v')).toMatch(/^14\//)
      expect(params.get('layers')).toBe('keep')
      expect(params.get('map')).toBe('keep')
      expect(params.get('sel')).toBe('keep')
    })
  })
})

// These calls must remain invalid for typed consumers.
function typedState() { return useUrlState(schema) }
function typeChecks(state: ReturnType<typeof typedState>) {
  // @ts-expect-error fields are required
  const options: MapUrlOptions<'layers', 'map', 'sel'> = {}
  void options
  // @ts-expect-error the key is not in the schema
  mapUrlState(state, { fields: { ...mapNames, layers: 'unknown' } })
  // @ts-expect-error tab has a different codec
  mapUrlState(state, { fields: { ...mapNames, layers: 'tab' } })
  // @ts-expect-error one key cannot hold both layers and view
  mapUrlState(state, { fields: { ...mapNames, view: mapNames.layers } })
}
void typeChecks

// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { computed, watch } from 'vue'
import type { Ref, WritableComputedRef } from 'vue'
import type { MapErrorEvent, MapStateEvent } from '../maps/contract'
import type { Position } from '../maps/types'
import { fieldKey } from './codecs'
import { mapView, parseSelectionKey, selectionKey } from './geo'
import type { MapViewport, Selection } from './geo'
import type { SetOptions } from './useUrlState'

type MapUrlValues = { layers: string[] | undefined; map: MapViewport | undefined; sel: Selection | undefined }

export interface MapUrlSource {
  state: Readonly<Ref<MapUrlValues>>
  /** The URL without changes waiting for their write: the map follows it, not a write that is refused. */
  committed: Readonly<Ref<MapUrlValues>>
  set(patch: { layers?: string[] | undefined; map?: MapViewport | undefined; sel?: Selection | undefined }, options?: SetOptions): void
}

export interface MapUrlOptions {
  /** Ids of every layer the map has. With it, ids the map does not know are ignored and switching all on is written as no `layers` at all. */
  allLayers?: () => readonly string[]
  /** The map frames itself (`fit`) instead of starting at a view: its first reported view is not a choice and is not written. */
  fit?: boolean
}

export interface MapFlyTarget {
  flyTo(target: { center: Position; zoom?: number }): void
}

export interface MapUrlBinding {
  /** The view of the URL when the map was set up, for `center` and `zoom`, which the map reads only at start. */
  initial: { center?: Position; zoom?: number }
  /** `v-model:visible` of the map. */
  visible: WritableComputedRef<string[] | undefined>
  /** `v-model:selected` of the map, `layer:id`. */
  selected: WritableComputedRef<string | undefined>
  /** `@state` of the map; keeps the view in the URL. */
  onState(event: MapStateEvent): void
  /** `@ready` of the map: on a URL with no `map` the view it starts at is the baseline, so a first pan is written. With `fit` the first reported view is the baseline instead. */
  onReady(map: { getCenter(): { lng: number; lat: number }; getZoom(): number }): void
  /** `@error` of the map: a `sel` the map did not find is dropped from the URL by replacing the entry, so Back is not sent to the link that pushes it again. */
  onError(event: MapErrorEvent): void
  /** Moves the map when the view in the URL changes by another way than the map's own (back, a pasted link); when the URL loses its `map`, back to the baseline view. */
  follow(map: Ref<MapFlyTarget | null | undefined>): void
}

const viewCodec = mapView()

// Longer than the map's flight (1 s) and its state debounce (200 ms): a target the map cannot reach does not hold the writes back for good.
const flightWindow = 1500

// Entries a refused write, or a binding whose `follow` is never called, would leave behind for good.
const ownLimit = 16
const remember = <T>(own: T[], value: T) => [...own, value].slice(-ownLimit)

/** Binds a `MapView` to the `layers`, `map` and `sel` of a `useUrlState` that holds `mapUrlFields()`. */
export function mapUrlState(url: MapUrlSource, options: MapUrlOptions = {}): MapUrlBinding {
  const start = url.state.value.map
  let reported = start ? fieldKey(viewCodec, start) : undefined
  // A map opened on a bare URL is at its own view, or frames itself (`fit`) after its data arrives; neither is something a person chose to share.
  let baseline = !start
  let startKey: string | undefined
  let startView: MapViewport | undefined
  let flight: { key: string; timer: ReturnType<typeof setTimeout>; dropped?: MapViewport } | undefined
  let notFound: string | undefined
  // What this binding handed to `url.set`, oldest first, until it shows in the URL. A router lands a write only when its guards resolve, possibly after the map reported newer views, and such a landing is not a navigation.
  let ownViews: string[] = []
  let ownSels: Array<string | undefined> = []

  const visible = computed<string[] | undefined>({
    get() {
      const ids = url.state.value.layers
      const known = options.allLayers?.()
      return ids && known ? ids.filter((id) => known.includes(id)) : ids
    },
    set(ids) {
      const known = options.allLayers?.()
      const all = ids && known && known.length === ids.length && known.every((id) => ids.includes(id))
      url.set({ layers: all ? undefined : ids })
    },
  })

  const selected = computed<string | undefined>({
    get: () => (url.state.value.sel ? selectionKey(url.state.value.sel) : undefined),
    set(key) {
      const stale = key === undefined && notFound !== undefined
      notFound = undefined
      if (key !== (url.state.value.sel ? selectionKey(url.state.value.sel) : undefined)) ownSels = remember(ownSels, key)
      url.set({ sel: key ? parseSelectionKey(key) : undefined }, stale ? { history: 'replace' } : undefined)
    },
  })

  function onError(event: MapErrorEvent) {
    const sel = url.state.value.sel
    if (event.code === 'selection-not-found' && sel && selectionKey(sel) === event.message) notFound = event.message
  }

  function cancelFlight() {
    if (flight) clearTimeout(flight.timer)
    flight = undefined
  }

  // A flight that ended without reaching its target: the last view the person made in the meantime is the one to keep.
  function expireFlight() {
    const dropped = flight?.dropped
    flight = undefined
    if (dropped) apply(dropped)
  }

  function apply(view: MapViewport) {
    const key = fieldKey(viewCodec, view)
    reported = key
    if (baseline) {
      baseline = false
      startKey = key
      startView = view
    } else if (key !== startKey || url.state.value.map) {
      if (key !== fieldKey(viewCodec, url.state.value.map)) ownViews = remember(ownViews, key)
      url.set({ map: view })
    }
  }

  // An entry that landed ends itself and every older one: a debounce may have merged those into it, or the budget refused them.
  function landed<T>(own: T[], value: T): { own: T[]; found: boolean } {
    const index = own.indexOf(value)
    return index < 0 ? { own: [], found: false } : { own: own.slice(index + 1), found: true }
  }

  function onState(event: MapStateEvent) {
    const view = { center: event.center, zoom: event.zoom }
    if (flight && fieldKey(viewCodec, view) !== flight.key) {
      flight.dropped = view
      return
    }
    cancelFlight()
    apply(view)
  }

  function onReady(instance: { getCenter(): { lng: number; lat: number }; getZoom(): number }) {
    if (!baseline || options.fit) return
    const { lng, lat } = instance.getCenter()
    startView = { center: [lng, lat], zoom: instance.getZoom() }
    startKey = reported = fieldKey(viewCodec, startView)
    baseline = false
  }

  function follow(map: Ref<MapFlyTarget | null | undefined>) {
    const selKey = () => (url.committed.value.sel ? selectionKey(url.committed.value.sel) : undefined)
    watch(
      () => [url.committed.value.map, selKey()] as const,
      ([changed, sel], [before, selBefore]) => {
        const selMoved = sel !== selBefore
        const mapMoved = changed ? fieldKey(viewCodec, changed) !== fieldKey(viewCodec, before) : before !== undefined
        const ownSel = selMoved ? landed(ownSels, sel) : undefined
        const ownView = mapMoved ? landed(ownViews, fieldKey(viewCodec, changed)) : undefined
        if (ownSel) ownSels = ownSel.own
        if (ownView) ownViews = ownView.own
        const cleared = selMoved && !ownSel!.found && sel === undefined
        if ((!mapMoved || ownView!.found) && !cleared) return
        const view = changed ?? startView
        if (!view) {
          startKey ??= reported
          return
        }
        const key = fieldKey(viewCodec, view)
        if (key === reported && !cleared) return
        reported = key
        cancelFlight()
        if (!map.value) return
        flight = { key, timer: setTimeout(expireFlight, flightWindow) }
        map.value.flyTo({ center: view.center, zoom: view.zoom })
      },
      // After the render: the map eases to a selection the link brings while it takes its props, and the link's view must be what it ends at.
      { flush: 'post' },
    )
  }

  return { initial: start ? { center: start.center, zoom: start.zoom } : {}, visible, selected, onState, onReady, onError, follow }
}

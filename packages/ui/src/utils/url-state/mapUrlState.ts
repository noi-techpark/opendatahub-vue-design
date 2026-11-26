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

/** The fields of the URL state a map is bound to, by the key each has in the app's schema; the names are the app's. */
export interface MapUrlFields<L extends string, V extends string, S extends string> {
  /** Ids of the layers switched on (`layerIds` codec). */
  layers: L
  /** The map's view (`mapView` codec). */
  view: V
  /** The selected record (`selection` codec). */
  selection: S
}

export type MapUrlValues<L extends string, V extends string, S extends string> = {
  [K in L]: string[] | undefined
} & { [K in V]: MapViewport | undefined } & { [K in S]: Selection | undefined }

export interface MapUrlSource<L extends string, V extends string, S extends string> {
  state: Readonly<Ref<MapUrlValues<L, V, S>>>
  /** The URL without changes waiting for their write: the map follows it, not a write that is refused. */
  committed: Readonly<Ref<MapUrlValues<L, V, S>>>
  set(patch: Partial<MapUrlValues<L, V, S>>, options?: SetOptions): void
}

export interface MapUrlOptions<L extends string, V extends string, S extends string> {
  /** The keys of the layers, the view and the selection in the source's state. */
  fields: MapUrlFields<L, V, S>
  /** Ids of every layer the map has. With it, ids the map does not know are ignored and switching all on is written as no layer list at all. */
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
  /** `@ready` of the map: on a URL with no view the view it starts at is the baseline, so a first pan is written. With `fit` the first reported view is the baseline instead. */
  onReady(map: { getCenter(): { lng: number; lat: number }; getZoom(): number }): void
  /** `@error` of the map: a selection the map did not find is dropped from the URL by replacing the entry, so Back is not sent to the link that pushes it again. */
  onError(event: MapErrorEvent): void
  /** Moves the map when the view in the URL changes by another way than the map's own (back, a pasted link); when the URL loses its view, back to the baseline view. */
  follow(map: Ref<MapFlyTarget | null | undefined>): void
}

const viewCodec = mapView()

// Longer than the map's flight (1 s) and its state debounce (200 ms): a target the map cannot reach does not hold the writes back for good.
const flightWindow = 1500

// Entries a refused write, or a binding whose `follow` is never called, would leave behind for good.
const ownLimit = 16
const remember = <T>(own: T[], value: T) => [...own, value].slice(-ownLimit)

/**
 * Binds a `MapView` to three fields of a `useUrlState` (`options.fields`): the layer list, the view and
 * the selection. The library holds no parameter names; the schema's codecs are `layerIds`, `mapView` and `selection`.
 */
export function mapUrlState<L extends string, V extends string, S extends string>(
  url: MapUrlSource<L, V, S>,
  options: MapUrlOptions<L, V, S>,
): MapUrlBinding {
  const { layers: layersKey, view: viewKey, selection: selKey } = options.fields
  const development = (import.meta as { env?: { DEV?: boolean } }).env?.DEV === true || (typeof process !== 'undefined' && process.env.NODE_ENV !== 'production')
  if (development && new Set([layersKey, viewKey, selKey]).size !== 3) throw new Error('Map URL fields must have distinct names')
  // The keys are generic, so TypeScript cannot index the intersection by them; each read goes through one of these.
  const layersOf = (values: MapUrlValues<L, V, S>) => values[layersKey] as string[] | undefined
  const viewOf = (values: MapUrlValues<L, V, S>) => values[viewKey] as MapViewport | undefined
  const selOf = (values: MapUrlValues<L, V, S>) => values[selKey] as Selection | undefined
  const only = (key: string, value: unknown) => ({ [key]: value }) as Partial<MapUrlValues<L, V, S>>
  const start = viewOf(url.state.value)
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
      const ids = layersOf(url.state.value)
      const known = options.allLayers?.()
      return ids && known ? ids.filter((id) => known.includes(id)) : ids
    },
    set(ids) {
      const known = options.allLayers?.()
      const all = ids && known && known.length === ids.length && known.every((id) => ids.includes(id))
      url.set(only(layersKey, all ? undefined : ids))
    },
  })

  const selected = computed<string | undefined>({
    get: () => {
      const sel = selOf(url.state.value)
      return sel ? selectionKey(sel) : undefined
    },
    set(key) {
      const stale = key === undefined && notFound !== undefined
      notFound = undefined
      const current = selOf(url.state.value)
      if (key !== (current ? selectionKey(current) : undefined)) ownSels = remember(ownSels, key)
      url.set(only(selKey, key ? parseSelectionKey(key) : undefined), stale ? { history: 'replace' } : undefined)
    },
  })

  function onError(event: MapErrorEvent) {
    const sel = selOf(url.state.value)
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
    } else if (key !== startKey || viewOf(url.state.value)) {
      if (key !== fieldKey(viewCodec, viewOf(url.state.value))) ownViews = remember(ownViews, key)
      url.set(only(viewKey, view))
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
    const committedSel = () => {
      const sel = selOf(url.committed.value)
      return sel ? selectionKey(sel) : undefined
    }
    watch(
      () => [viewOf(url.committed.value), committedSel()] as const,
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

// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { computed, watch } from 'vue'
import type { Ref, WritableComputedRef } from 'vue'
import type { MapStateEvent } from '../maps/contract'
import type { Position } from '../maps/types'
import { fieldKey } from './codecs'
import { mapView, parseSelectionKey, selectionKey } from './geo'
import type { MapViewport, Selection } from './geo'
import type { SetOptions } from './useUrlState'

export interface MapUrlSource {
  state: Readonly<Ref<{ layers: string[] | undefined; map: MapViewport | undefined; sel: Selection | undefined }>>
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
  /** Moves the map when the view in the URL changes by another way than the map's own (back, a pasted link). */
  follow(map: Ref<MapFlyTarget | null | undefined>): void
}

const viewCodec = mapView()

/** Binds a `MapView` to the `layers`, `map` and `sel` of a `useUrlState` that holds `mapUrlFields()`. */
export function mapUrlState(url: MapUrlSource, options: MapUrlOptions = {}): MapUrlBinding {
  const start = url.state.value.map
  let reported = start ? fieldKey(viewCodec, start) : undefined
  // A map opened on a bare URL is at its own view, or frames itself (`fit`) after its data arrives; neither is something a person chose to share.
  let baseline = !start
  let startKey: string | undefined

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
    set: (key) => url.set({ sel: key ? parseSelectionKey(key) : undefined }),
  })

  function onState(event: MapStateEvent) {
    const view = { center: event.center, zoom: event.zoom }
    reported = fieldKey(viewCodec, view)
    if (baseline) baseline = false
    else if (reported !== startKey || url.state.value.map) url.set({ map: view })
  }

  function onReady(instance: { getCenter(): { lng: number; lat: number }; getZoom(): number }) {
    if (!baseline || options.fit) return
    const { lng, lat } = instance.getCenter()
    startKey = reported = fieldKey(viewCodec, { center: [lng, lat], zoom: instance.getZoom() })
    baseline = false
  }

  function follow(map: Ref<MapFlyTarget | null | undefined>) {
    watch(
      () => url.state.value.map,
      (view) => {
        if (!view || fieldKey(viewCodec, view) === reported) return
        reported = fieldKey(viewCodec, view)
        map.value?.flyTo({ center: view.center, zoom: view.zoom })
      },
    )
  }

  return { initial: start ? { center: start.center, zoom: start.zoom } : {}, visible, selected, onState, onReady, follow }
}

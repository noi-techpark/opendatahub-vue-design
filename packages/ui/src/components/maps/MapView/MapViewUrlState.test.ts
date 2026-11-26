// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// MapView and mapUrlState together: what the binding asks of the map must still be there once the map has reacted to the selection.
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import type { MapFeatureInput, MapLayerSpec } from '../../../utils/maps/contract'
import { fakes } from '../../../utils/maps/maplibre.fake'
import type { FakeMap } from '../../../utils/maps/maplibre.fake'
import { mapUrlState } from '../../../utils/url-state/mapUrlState'
import type { MapFlyTarget } from '../../../utils/url-state/mapUrlState'
import { mapFields, mapNames } from '../../../utils/url-state/mapUrlState.fixture'
import { defineUrlSchema } from '../../../utils/url-state/schema'
import { useUrlState } from '../../../utils/url-state/useUrlState'
import MapView from './MapView.vue'

vi.mock('maplibre-gl', async () => await import('../../../utils/maps/maplibre.fake'))

const schema = defineUrlSchema({ ...mapFields })
const go = (url: string) => window.history.replaceState(null, '', url)

const points: MapFeatureInput[] = [0, 1].map((i) => ({ id: `a${i}`, title: `Place a${i}`, geometry: { type: 'Point', coordinates: [11 + i * 0.01, 46.5] }, properties: { id: `a${i}` } }))
const layers: MapLayerSpec[] = [{ id: 'a', title: 'A', source: { type: 'features', features: points } }]

afterEach(() => {
  document.body.innerHTML = ''
  fakes.reset()
})

describe('MapView bound to the URL', () => {
  it('ends at the view of a link with a selection and a map, not at the ease the selection makes', async () => {
    go('/v')
    const Host = defineComponent({
      setup() {
        const url = useUrlState(schema, { debounce: 50 })
        const binding = mapUrlState(url, { fields: mapNames, allLayers: () => ['a'] })
        const map = ref<MapFlyTarget | null>(null)
        binding.follow(map)
        return () =>
          h(MapView, {
            ref: map,
            layers,
            center: binding.initial.center,
            zoom: binding.initial.zoom,
            selected: binding.selected.value,
            'onUpdate:selected': (key: string | undefined) => (binding.selected.value = key),
            onState: binding.onState,
          })
      },
    })
    mount(Host, { attachTo: document.body })
    await vi.waitFor(() => expect(fakes.maps.length).toBeGreaterThan(0))
    await flushPromises()
    const map = fakes.maps[0] as FakeMap
    map.fire('style.load')

    go('/v?sel=a:a1&map=14/46.5/11.2')
    window.dispatchEvent(new PopStateEvent('popstate'))
    await flushPromises()

    const eases = map.calls.filter(([name]) => name === 'easeTo')
    expect(eases.length).toBeGreaterThan(1)
    expect(eases.at(-1)![1]).toMatchObject({ center: [11.2, 46.5], zoom: 14 })
  })
})

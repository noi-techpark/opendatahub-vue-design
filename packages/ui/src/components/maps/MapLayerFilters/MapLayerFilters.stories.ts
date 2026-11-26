// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import * as maplibre from 'maplibre-gl'
import { computed, ref } from 'vue'
import type { MapLayerSpec } from '../../../utils/maps/contract'
import type { LayerFilter, LayerFilterSpec } from '../../../utils/maps/layerFilters'
import { registerStubTiles, stubFetch } from '../../../utils/maps/stubTiles.fake'
import { layerFilter } from '../../../utils/url-state/geo'
import { defineUrlSchema } from '../../../utils/url-state/schema'
import { useUrlState } from '../../../utils/url-state/useUrlState'
import MapView from '../MapView/MapView.vue'
import MapLayerFilters from './MapLayerFilters.vue'

const origins = ['A22', 'FAMAS', 'Bolzano', 'Merano', 'Bressanone', 'Brunico', 'Vipiteno', 'Laives', 'Appiano', 'Caldaro']
const answers: Record<string, LayerFilterSpec[]> = {
  '/tiles/layer/parking.stations/filters': [
    { name: 'active', type: 'bool', values: [{ value: 'true', count: 812 }, { value: 'false', count: 40 }], other: 0 },
    { name: 'origin', type: 'enum', values: origins.map((value, i) => ({ value, count: 600 - i * 55 })), other: 12 },
  ],
  '/tiles/layer/poi.lts/filters': [{ name: 'source', type: 'enum', values: [{ value: 'lts', count: 3104 }, { value: 'idm', count: 820 }], other: 0 }],
  '/tiles/layers/filters?keys=parking.bolzano,parking.merano': [
    { name: 'active', type: 'bool', values: [{ value: 'true', count: 120 }, { value: 'false', count: 8 }], other: 0 },
    { name: 'origin', type: 'enum', values: [{ value: 'FAMAS', count: 90 }], other: 0 },
  ],
  '/tiles/layer/parking.bolzano/filters': [
    { name: 'active', type: 'bool', values: [{ value: 'true', count: 70 }, { value: 'false', count: 5 }], other: 0 },
    { name: 'origin', type: 'enum', values: [{ value: 'FAMAS', count: 90 }], other: 0 },
  ],
  '/tiles/layer/parking.merano/filters': [{ name: 'active', type: 'bool', values: [{ value: 'true', count: 50 }, { value: 'false', count: 3 }], other: 0 }],
}

registerStubTiles(maplibre)

const tiles = (id: string, title: string, url: string, extra: Partial<MapLayerSpec> = {}): MapLayerSpec => ({ id, title, source: { type: 'tiles', url, layers: ['points'] }, ...extra })

const meta = {
  title: 'Components/Maps/MapLayerFilters',
  component: MapLayerFilters,
  // The stories read no network: the filters answer from the table above and from the stub layer.
  beforeEach: () => {
    const real = globalThis.fetch
    const stub = stubFetch(real)
    globalThis.fetch = async (input, init) => {
      const body = answers[String(input)]
      return body ? new Response(JSON.stringify({ filters: body })) : stub(input, init)
    }
    return () => {
      globalThis.fetch = real
    }
  },
  args: {
    open: true,
    names: { active: 'In service', origin: 'Origin', source: 'Source' },
    layers: [tiles('parking.stations', 'Parking stations', '/tiles/layer/parking.stations/{z}/{x}/{y}.pbf'), tiles('poi.lts', 'Points of interest', '/tiles/layer/poi.lts/{z}/{x}/{y}.pbf')],
  },
  render: (args) => ({
    components: { MapLayerFilters },
    setup: () => {
      const filter = ref<LayerFilter>({})
      const applied = ref<Record<string, LayerFilter>>({})
      const pending = ref<string[]>([])
      const onApply = (filters: Record<string, LayerFilter>, waiting: string[]) => {
        applied.value = filters
        pending.value = waiting
      }
      return { args, filter, applied, pending, onApply }
    },
    template: `<div class="flex flex-wrap items-start gap-6">
  <MapLayerFilters v-bind="args" v-model="filter" @apply="onApply" />
  <dl class="text-body-sm"><dt class="font-bold">Model (the URL)</dt><dd><code>{{ JSON.stringify(filter) }}</code></dd><dt class="mt-2 font-bold">Per layer (the tiles)</dt><dd><code>{{ JSON.stringify(applied) }}</code></dd><dt class="mt-2 font-bold">Pending</dt><dd><code>{{ JSON.stringify(pending) }}</code></dd></dl>
</div>`,
  }),
} satisfies Meta<typeof MapLayerFilters>

export default meta
type Story = StoryObj<typeof meta>

/** Two layers on: a yes/no attribute, a long list with a search, and an attribute only the second layer has. */
export const Default: Story = {}

/** A dataset's merged layer: `origin` is declared by one of its two distributions, and the panel says so. */
export const MergedLayer: Story = {
  args: {
    layers: [
      tiles('parking', 'Parking', '/tiles/layers/{z}/{x}/{y}.pbf?keys=parking.bolzano,parking.merano', {
        children: [
          { id: 'parking.bolzano', title: 'Parking Bolzano' },
          { id: 'parking.merano', title: 'Parking Merano' },
        ],
      }),
    ],
  },
}

/** Closed, as it sits over a map until it is opened. */
export const Closed: Story = { args: { open: false } }

const schema = defineUrlSchema({ filter: layerFilter() })

/**
 * The panel in the map's toolbar, its choice in the URL under the name this story gives it (`filter=`, the registry's). The tiles come from a stand-in that
 * filters as geo-api does and answers after 0.8 s, so a filter changed while tiles load can be watched.
 * A layer is held back while something is chosen and its filters are not known yet, never drawn unfiltered.
 */
export const OnAMap: Story = {
  args: { layers: [] },
  render: () => ({
    components: { MapView, MapLayerFilters },
    setup: () => {
      const url = useUrlState(schema)
      const filter = url.model('filter')
      const layers: MapLayerSpec[] = [{ ...tiles('stations', 'Stations', 'stub://tiles/layer/stations/{z}/{x}/{y}.pbf'), initial: 'S', color: 'map-kind-2' }]
      const applied = ref<Record<string, LayerFilter>>({})
      const pending = ref<string[]>([])
      const shown = computed(() =>
        layers.filter((layer) => !pending.value.includes(layer.id)).map((layer) => (layer.source?.type === 'tiles' ? { ...layer, source: { ...layer.source, filter: applied.value[layer.id] } } : layer)),
      )
      const onApply = (filters: Record<string, LayerFilter>, waiting: string[]) => {
        applied.value = filters
        pending.value = waiting
      }
      return { layers, shown, filter, onApply, names: { active: 'In service', origin: 'Origin' } }
    },
    template: `<div class="h-[32rem]"><MapView :layers="shown" :center="[11.35, 46.5]" :zoom="10">
  <template #toolbar><MapLayerFilters :layers="layers" :names="names" open v-model="filter" @apply="onApply" /></template>
</MapView></div>`,
  }),
}

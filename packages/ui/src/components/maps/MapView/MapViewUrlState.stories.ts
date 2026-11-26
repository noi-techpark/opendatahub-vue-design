// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { onBeforeUnmount, ref } from 'vue'
import type { MapFeatureInput, MapLayerSpec } from '../../../utils/maps/contract'
import { defineUrlSchema } from '../../../utils/url-state/schema'
import { layerIds, mapView, selection } from '../../../utils/url-state/geo'
import { mapUrlState } from '../../../utils/url-state/mapUrlState'
import { urlStateEvent, useUrlState } from '../../../utils/url-state/useUrlState'
import { labFeatures, labLayers } from '../MapLab/lab-data'
import MapView from './MapView.vue'

const meta = {
  title: 'Components/Maps/MapView URL state',
  component: MapView,
  parameters: { showcase: { viewports: [1280, 375], height: 640 } },
} satisfies Meta<typeof MapView>

export default meta
type Story = StoryObj<typeof meta>

const specs: MapLayerSpec[] = (() => {
  const all = labFeatures(3)
  return labLayers.slice(0, 3).map((layer) => ({
    id: layer.id,
    title: layer.label,
    initial: layer.letter,
    color: layer.token,
    source: {
      type: 'features',
      features: all
        .filter((feature) => feature.properties.layer === layer.id)
        .map((feature): MapFeatureInput => ({ id: feature.properties.id, title: `${layer.label} ${feature.properties.id}`, geometry: feature.geometry, properties: { id: feature.properties.id } })),
    },
  }))
})()

const schema = defineUrlSchema({ layers: layerIds(), map: mapView(), sel: selection() })

/**
 * A map whose view is the URL's: switch layers, pan, zoom and choose a pin, and the query below follows
 * (`layers`, `map` as `zoom/lat/lon`, `sel` as `layer:id`). Reload the frame or open the address in
 * another tab and the same view comes back; Back and Forward move the map. Parameters the page does not
 * own, such as Storybook's `id`, are kept. The map itself never touches the URL (MAP-706): `useUrlState`
 * and `mapUrlState` do, in the page.
 */
export const MirroredToTheUrl: Story = {
  render: () => ({
    components: { MapView },
    setup() {
      const url = useUrlState(schema)
      const binding = mapUrlState(url, { fields: { layers: 'layers', view: 'map', selection: 'sel' }, allLayers: () => specs.map((layer) => layer.id), fit: true })
      const map = ref<InstanceType<typeof MapView> | null>(null)
      binding.follow(map)
      const query = ref(window.location.search)
      const refresh = () => (query.value = window.location.search)
      window.addEventListener(urlStateEvent, refresh)
      onBeforeUnmount(() => window.removeEventListener(urlStateEvent, refresh))
      return { binding, map, query, layers: specs }
    },
    template: `<div class="flex h-[560px] flex-col gap-2">
  <div class="min-h-0 flex-1">
    <MapView ref="map" :layers="layers" :fit="!binding.initial.center" :center="binding.initial.center" :zoom="binding.initial.zoom"
      v-model:visible="binding.visible.value" v-model:selected="binding.selected.value" @state="binding.onState" @ready="binding.onReady" @error="binding.onError" />
  </div>
  <code class="block break-all rounded-inner bg-surface-sunken p-2 text-body-sm text-ink" data-testid="query">{{ query || '(no parameters: the defaults)' }}</code>
</div>`,
  }),
}

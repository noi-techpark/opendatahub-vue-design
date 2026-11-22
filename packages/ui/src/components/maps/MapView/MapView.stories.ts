// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import { parkingPoints, scatteredPoints } from '../../../utils/maps/samplePoints.fake'
import { kindColor } from '../../../utils/maps/pin'
import MapView from './MapView.vue'

const meta = {
  title: 'Components/Maps/MapView',
  component: MapView,
  args: { points: parkingPoints },
  parameters: { showcase: { viewports: [1280, 375], height: 520 } },
  decorators: [() => ({ template: '<div class="h-[480px]"><story /></div>' })],
  render: (args) => ({
    components: { MapView },
    setup: () => ({ args, selected: ref<string | undefined>(args.selected) }),
    template: '<MapView v-bind="args" v-model:selected="selected" />',
  }),
} satisfies Meta<typeof MapView>

export default meta
type Story = StoryObj<typeof meta>

/** Twelve places, fewer than the clustering threshold, so every one has its own marker and the view fits them all. Each pin is coloured by the `kind` of its place, and choosing a pin greys out the pins of other kinds. Choose a pin or a list entry to select it. */
export const Default: Story = {}

/** Above the threshold, nearby places merge into numbered clusters; choosing one zooms in until it splits. */
export const Clustered: Story = { args: { points: scatteredPoints(120) } }

/** The `detail` slot is a card over the map's bottom left on wide maps and a bottom sheet on narrow ones. */
export const WithDetail: Story = {
  render: (args) => ({
    components: { MapView },
    setup: () => ({ args, selected: ref<string | undefined>('bz-centro') }),
    template: `<MapView v-bind="args" v-model:selected="selected">
  <template #detail="{ point }">
    <h3 class="text-ui font-bold">{{ point.label }}</h3>
    <p class="mt-1 text-body-sm text-ink-muted">Bolzano - Bozen · 540 spaces</p>
    <p class="mt-2 text-body">212 free</p>
  </template>
</MapView>`,
  }),
}

/** The `legend` slot sits at the bottom right above the attribution. */
export const WithLegend: Story = {
  render: (args) => ({
    components: { MapView },
    setup: () => ({ args, kindColor, kinds: [['parking', 'Car park'], ['park-and-ride', 'Park and ride'], ['sensors', 'Sensors']] }),
    template: `<MapView v-bind="args">
  <template #legend>
    <ul class="flex flex-col gap-1">
      <li v-for="[kind, name] in kinds" :key="kind" class="flex items-center gap-2">
        <span class="size-3 rounded-full border border-ink" :style="{ background: kindColor(kind) }" aria-hidden="true" />{{ name }}
      </li>
    </ul>
  </template>
</MapView>`,
  }),
}

/** Strings are props: here the German names of the map, the list and the cluster markers. */
export const Translated: Story = {
  args: {
    labels: { map: 'Karte', list: 'Orte', cluster: '{count} Orte, hineinzoomen', close: 'Details schliessen' },
    clusterAbove: 5,
  },
}

/** `selectable` off shows the places as context only: no focus, no clicks, as under a drawing tool. */
export const DisplayOnly: Story = { args: { selectable: false } }

// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import MapLayerList from './MapLayerList.vue'

const layers = Array.from({ length: 12 }, (_, index) => ({
  id: `layer-${index}`,
  label: `Parking facilities, ${['inventory', 'occupancy', 'tariffs', 'forecast'][index % 4]} ${index + 1}`,
  description: 'Static',
  color: `map-kind-${(index % 8) + 1}`,
}))

const meta = {
  title: 'Components/Maps/MapLayerList',
  component: MapLayerList,
  args: {
    title: 'Layers',
    selected: [],
    layers,
    summary: '12 of 12 layers on',
    allLabel: 'Show all',
    clearLabel: 'Hide all',
    filterLabel: 'Filter layers',
  },
  render: (args) => ({
    components: { MapLayerList },
    setup: () => ({ args, selected: ref(args.layers.map((layer) => layer.id)) }),
    template: '<div class="max-w-sm"><MapLayerList v-bind="args" v-model:selected="selected" /></div>',
  }),
} satisfies Meta<typeof MapLayerList>

export default meta
type Story = StoryObj<typeof meta>

/** More layers than `filterAbove` (8), so the filter field is there. The buttons and the filter stay at the top while the list scrolls, in a drawer too. */
export const Default: Story = {}

export const Short: Story = { args: { layers: layers.slice(0, 3), summary: '3 of 3 layers on' } }

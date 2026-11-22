// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import MapPanel from './MapPanel.vue'

const areas = [
  { id: 'bolzano', label: 'Bolzano', count: 128, x: 50.7, y: 57.7 },
  { id: 'merano', label: 'Merano', count: 64, x: 30.4, y: 31.9 },
  { id: 'bressanone', label: 'Bressanone', count: 41, x: 45.4, y: 21.9 },
  { id: 'brunico', label: 'Brunico', count: 29, x: 63.5, y: 11.1 },
  { id: 'ora', label: 'Ora', count: 18, x: 64.1, y: 76.7 },
]

const meta = {
  title: 'Domain/Catalog/MapPanel',
  component: MapPanel,
  args: {
    areas,
    caption: 'Numbers are locations in each area. Selecting an area narrows the location cards to it.',
  },
  parameters: { showcase: { viewports: [768, 375] } },
  decorators: [() => ({ template: '<div class="w-[351px]"><story /></div>' })],
  render: (args) => ({
    components: { MapPanel },
    setup: () => ({ args, selected: ref<string | undefined>() }),
    template: '<MapPanel v-bind="args" v-model:selected="selected" />',
  }),
} satisfies Meta<typeof MapPanel>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const AreaSelected: Story = {
  render: (args) => ({
    components: { MapPanel },
    setup: () => ({ args, selected: ref<string | undefined>('merano') }),
    template: '<MapPanel v-bind="args" v-model:selected="selected" />',
  }),
}

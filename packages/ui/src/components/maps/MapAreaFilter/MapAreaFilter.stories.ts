// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { computed, ref } from 'vue'
import { parkingPoints } from '../../../utils/maps/samplePoints.fake'
import { withinArea } from '../../../utils/maps/geo'
import MapAreaFilter from './MapAreaFilter.vue'
import type { AreaFilterValue } from './MapAreaFilter.vue'

const meta = {
  title: 'Components/Maps/MapAreaFilter',
  component: MapAreaFilter,
  parameters: { showcase: { viewports: [1280, 375], height: 640 } },
  render: (args) => ({
    components: { MapAreaFilter },
    setup: () => ({ args, area: ref<AreaFilterValue | undefined>(args.modelValue) }),
    template: '<MapAreaFilter v-bind="args" v-model="area" />',
  }),
} satisfies Meta<typeof MapAreaFilter>

export default meta
type Story = StoryObj<typeof meta>

/** The filter alone, with no places on the map. Draw a rectangle or a polygon, or enter the edges as numbers, which is also the way without a pointer. */
export const Default: Story = {}

/** `points` are shown as context while the area is drawn; the component only reports the area. */
export const WithPoints: Story = { args: { points: parkingPoints } }

/** An area set through `v-model` is drawn and can be reshaped. */
export const WithArea: Story = {
  args: {
    points: parkingPoints,
    modelValue: {
      geometry: { type: 'Polygon', coordinates: [[[11.28, 46.45], [11.42, 46.45], [11.42, 46.53], [11.28, 46.53], [11.28, 46.45]]] },
      bbox: [11.28, 46.45, 11.42, 46.53],
    },
  },
}

/** What the page does with the area: `withinArea` keeps the items inside it. */
export const FilteringAList: Story = {
  args: { points: parkingPoints },
  render: (args) => ({
    components: { MapAreaFilter },
    setup() {
      const area = ref<AreaFilterValue | undefined>({
        geometry: { type: 'Polygon', coordinates: [[[11.28, 46.45], [11.42, 46.45], [11.42, 46.53], [11.28, 46.53], [11.28, 46.45]]] },
        bbox: [11.28, 46.45, 11.42, 46.53],
      })
      const inside = computed(() => (area.value ? withinArea(parkingPoints, area.value.geometry, area.value.bbox) : parkingPoints))
      return { args, area, inside }
    },
    template: `<div class="flex flex-col gap-3">
  <MapAreaFilter v-bind="args" v-model="area" />
  <p class="text-body-sm text-ink-muted" aria-live="polite">{{ inside.length }} of 12 places in the area</p>
  <ul class="grid gap-1 text-body sm:grid-cols-2"><li v-for="point in inside" :key="point.id">{{ point.label }}</li></ul>
</div>`,
  }),
}

/** `tools` limits the toolbar, here to rectangles only. */
export const RectangleOnly: Story = { args: { tools: ['rectangle'] } }

// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import Checkbox from '../../forms/Checkbox/Checkbox.vue'
import FilterGroup from '../../forms/FilterGroup/FilterGroup.vue'
import FilterLayout from './FilterLayout.vue'

const meta = {
  title: 'Components/Layout/FilterLayout',
  component: FilterLayout,
  parameters: { layout: 'fullscreen', showcase: { height: 560 } },
  args: { filterCount: 2 },
  render: (args) => ({
    components: { FilterLayout, FilterGroup, Checkbox },
    setup: () => ({ args, mobility: ref(true), tourism: ref(true), environment: ref(false) }),
    template: `
      <FilterLayout v-bind="args">
        <template #filters>
          <FilterGroup title="Category">
            <div class="flex flex-col gap-2.5">
              <Checkbox v-model="mobility" label="Mobility" :count="120" />
              <Checkbox v-model="tourism" label="Tourism" :count="64" />
              <Checkbox v-model="environment" label="Environment" :count="38" />
            </div>
          </FilterGroup>
        </template>
        <div class="p-4 sm:p-8">
          <p class="text-body">Results go here.</p>
        </div>
      </FilterLayout>`,
  }),
} satisfies Meta<typeof FilterLayout>

export default meta
type Story = StoryObj<typeof meta>

export const Desktop: Story = {
  globals: { viewport: { value: 'desktop', isRotated: false } },
  parameters: { showcase: { viewports: [1280, 375] } },
}

export const Tablet: Story = { globals: { viewport: { value: 'tablet', isRotated: false } } }

export const Mobile: Story = { globals: { viewport: { value: 'mobile', isRotated: false } } }

export const Compact: Story = { args: { compact: true }, globals: { viewport: { value: 'desktop', isRotated: false } } }

export const FiltersHidden: Story = { args: { filtersHidden: true }, globals: { viewport: { value: 'desktop', isRotated: false } } }

export const Fill: Story = {
  args: { fill: true },
  globals: { viewport: { value: 'desktop', isRotated: false } },
  render: (args) => ({
    components: { FilterLayout, FilterGroup, Checkbox },
    setup: () => ({ args, kinds: Array.from({ length: 16 }, (_, i) => `Kind ${i + 1}`) }),
    template: `
      <div class="flex h-[420px] flex-col">
        <FilterLayout v-bind="args">
          <template #filters>
            <FilterGroup title="Kind">
              <div class="flex flex-col gap-2.5">
                <Checkbox v-for="kind in kinds" :key="kind" :label="kind" />
              </div>
            </FilterGroup>
          </template>
          <div class="min-h-0 flex-1 overflow-y-auto p-4 sm:p-8">
            <p v-for="n in 30" :key="n" class="text-body">Result {{ n }}</p>
          </div>
        </FilterLayout>
      </div>`,
  }),
}

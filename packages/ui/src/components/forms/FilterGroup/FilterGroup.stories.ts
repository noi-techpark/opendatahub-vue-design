// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import Checkbox from '../Checkbox/Checkbox.vue'
import ChoiceChip from '../ChoiceChip/ChoiceChip.vue'
import FilterGroup from './FilterGroup.vue'
import SegmentedControl from '../SegmentedControl/SegmentedControl.vue'

const meta = {
  title: 'Components/Forms/FilterGroup',
  component: FilterGroup,
  args: { title: 'Access' },
} satisfies Meta<typeof FilterGroup>

export default meta
type Story = StoryObj<typeof meta>

export const WithChips: Story = {
  render: (args) => ({
    components: { FilterGroup, ChoiceChip },
    setup: () => ({ args, open: ref(true), request: ref(false) }),
    template: `
      <div class="w-[252px]">
        <FilterGroup v-bind="args">
          <div class="flex flex-wrap gap-1.5">
            <ChoiceChip v-model:selected="open">Open</ChoiceChip>
            <ChoiceChip v-model:selected="request">Upon Request</ChoiceChip>
          </div>
        </FilterGroup>
      </div>`,
  }),
}

export const WithTextAside: Story = {
  render: () => ({
    components: { FilterGroup, SegmentedControl },
    setup: () => ({ value: ref<string | undefined>(undefined) }),
    template: `
      <div class="w-[252px]">
        <FilterGroup title="Real-time">
          <template #aside>In any distribution</template>
          <SegmentedControl
            v-model="value"
            shape="pill"
            allow-deselect
            :options="[{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }]"
          />
        </FilterGroup>
      </div>`,
  }),
}

export const WithLinkAside: Story = {
  render: () => ({
    components: { FilterGroup, Checkbox },
    setup: () => ({ a: ref(true), b: ref(false) }),
    template: `
      <div class="w-[252px]">
        <FilterGroup title="Licence">
          <template #aside><a href="#" class="underline underline-offset-2">What these mean</a></template>
          <div class="flex flex-col gap-2.5">
            <Checkbox v-model="a" label="CC0" :count="80" description="Public domain dedication." />
            <Checkbox v-model="b" label="CC-BY" :count="140" />
          </div>
        </FilterGroup>
      </div>`,
  }),
}

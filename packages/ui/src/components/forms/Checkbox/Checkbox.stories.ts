// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Navigation } from '@lucide/vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import Checkbox from './Checkbox.vue'

const meta = {
  title: 'Components/Forms/Checkbox',
  component: Checkbox,
  args: { label: 'Mobility', count: 120 },
  render: (args) => ({
    components: { Checkbox },
    setup: () => ({ args, checked: ref(false) }),
    template: '<div class="w-[252px]"><Checkbox v-bind="args" v-model="checked" /></div>',
  }),
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const States: Story = {
  render: () => ({
    components: { Checkbox, Navigation },
    setup: () => ({ off: ref(false), on: ref(true), withIcon: ref(true), described: ref(false), rich: ref(false) }),
    template: `
      <div class="flex w-[252px] flex-col gap-2.5">
        <Checkbox v-model="off" label="Unchecked" :count="42" />
        <Checkbox v-model="on" label="Checked" :count="42" />
        <Checkbox v-model="withIcon" label="Mobility" :count="120">
          <template #icon><Navigation /></template>
        </Checkbox>
        <Checkbox v-model="described" label="With description" description="A short explanation shown under the label." />
        <Checkbox :model-value="false" label="Disabled" disabled />
        <Checkbox v-model="rich" :emphasize-checked="false">I accept the <a href="#terms" class="font-bold underline">terms of use</a></Checkbox>
      </div>`,
  }),
}

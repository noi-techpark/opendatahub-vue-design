// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import Tabs from './Tabs.vue'

const meta = {
  title: 'Components/Navigation/Tabs',
  component: Tabs,
  args: {
    label: 'Bookmarks',
    tabs: [
      { value: 'datasets', label: 'Datasets', count: 47 },
      { value: 'views', label: 'Configured views', count: 3 },
    ],
  },
  render: (args) => ({
    components: { Tabs },
    setup: () => ({ args, tab: ref('datasets') }),
    template: `
      <Tabs v-bind="args" v-model="tab">
        <template #datasets><p class="text-body">47 bookmarked datasets.</p></template>
        <template #views><p class="text-body">3 configured views.</p></template>
      </Tabs>`,
  }),
} satisfies Meta<typeof Tabs>

export default meta
type Story = StoryObj<typeof meta>

/** Two tabs that fit: the strip is not a scrolling area, so it has no thumb and no fade. */
export const Default: Story = {}

/** More tabs than the width holds: the strip scrolls sideways only, draws no native scrollbar (it stays as tall as when it fits) and fades the edge that hides tabs. */
export const Overflowing: Story = {
  args: {
    tabs: ['Overview', 'Explore data', 'Schema', 'Field inspector', 'Configured views', 'Files and versions', 'Access'].map((label) => ({ value: label, label })),
  },
  render: (args) => ({
    components: { Tabs },
    setup: () => ({ args, tab: ref('Overview') }),
    template: `
      <div class="max-w-sm">
        <Tabs v-bind="args" v-model="tab">
          <template v-for="t in args.tabs" :key="t.value" #[t.value]><p class="text-body">{{ t.label }} panel.</p></template>
        </Tabs>
      </div>`,
  }),
}

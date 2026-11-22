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

export const Default: Story = {}

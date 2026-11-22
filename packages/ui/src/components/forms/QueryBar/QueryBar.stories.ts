// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import QueryBar from './QueryBar.vue'

const meta = {
  title: 'Components/Forms/QueryBar',
  component: QueryBar,
  parameters: { showcase: { viewports: [1280, 375] } },
  args: {
    fields: [
      { value: 'sorigin', label: 'sorigin' },
      { value: 'municipality', label: 'municipality' },
    ],
    operators: [
      { value: 'equals', label: 'equals' },
      { value: 'contains', label: 'contains' },
    ],
  },
} satisfies Meta<typeof QueryBar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => ({
    components: { QueryBar },
    setup: () => ({ args, search: ref(''), field: ref('sorigin'), operator: ref('equals'), value: ref('skidata') }),
    template: '<QueryBar v-bind="args" v-model:search="search" v-model:field="field" v-model:operator="operator" v-model:value="value" />',
  }),
}

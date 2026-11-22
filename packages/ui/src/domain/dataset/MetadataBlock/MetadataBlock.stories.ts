// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import MetadataBlock from './MetadataBlock.vue'

const meta = {
  title: 'Domain/Dataset/MetadataBlock',
  component: MetadataBlock,
  args: {
    sections: [
      { id: 'endpoints', title: 'Endpoints and formats' },
      { id: 'keywords', title: 'Keywords', count: 6 },
      { id: 'categories', title: 'Categories', preview: 'Mobility · HVD' },
      { id: 'services', title: 'Data services', count: 2 },
    ],
    defaultOpen: ['endpoints'],
  },
} satisfies Meta<typeof MetadataBlock>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => ({
    components: { MetadataBlock },
    setup: () => ({ args }),
    template: `
      <MetadataBlock v-bind="args">
        <template #endpoints><p class="text-body">application/json</p></template>
        <template #keywords><p class="text-body">parking, occupancy, car park</p></template>
        <template #categories><p class="text-body">Mobility · High-value dataset</p></template>
        <template #services><p class="text-body">REST API · Swagger</p></template>
      </MetadataBlock>`,
  }),
}

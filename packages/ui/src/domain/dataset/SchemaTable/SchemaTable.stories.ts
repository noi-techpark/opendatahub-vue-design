// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import SchemaTable from './SchemaTable.vue'

const meta = {
  title: 'Domain/Dataset/SchemaTable',
  component: SchemaTable,
  args: {
    fields: [
      { id: 'scode', name: 'scode', description: 'Unique station code', type: 'string', nullPercent: 0, distinct: 184 },
      { id: 'sorigin', name: 'sorigin', description: 'Data provider', type: 'string', nullPercent: 0, distinct: 2 },
      { id: 'scoordinate', name: 'scoordinate', description: 'WGS84 position of the station', type: 'object', group: 'object' },
      { id: 'scoordinate.x', name: 'x', description: 'Longitude', type: 'number?', subtype: 'float64', parent: 'scoordinate', nullPercent: 2, distinct: 182 },
      { id: 'smetadata.paymentmethods', name: 'smetadata.paymentmethods', description: 'Accepted payment methods', type: 'array', group: 'array' },
      { id: 'smetadata.paymentmethods[*]', name: '[*]', type: 'string?', parent: 'smetadata.paymentmethods', nullPercent: 38, distinct: 5 },
      { id: 'old', name: 'free', type: 'number', nullPercent: 0, distinct: 541, deprecated: true },
    ],
  },
} satisfies Meta<typeof SchemaTable>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => ({ components: { SchemaTable }, setup: () => ({ args, inspected: ref(['sorigin']) }), template: '<SchemaTable v-bind="args" v-model:inspected="inspected" />' }),
}

export const WithDeprecated: Story = {
  args: { showDeprecated: true },
  render: Default.render,
}

export const WithoutInspect: Story = {
  args: { inspectable: false },
}

export const FoldedBehindShowAll: Story = {
  args: {
    inspectable: false,
    limit: 4,
    fields: Array.from({ length: 30 }, (_, index) => ({
      id: `field${index}`,
      name: `field${index}`,
      type: 'string',
      nullPercent: index % 7,
      distinct: index * 3,
    })),
  },
}

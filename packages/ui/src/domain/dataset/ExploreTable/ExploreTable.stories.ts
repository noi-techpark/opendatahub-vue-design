// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import type { ConcreteComponent } from 'vue'
import ExploreTable from './ExploreTable.vue'

// A generic component does not fit Meta's component typing; the stories pass args through a wrapper.
const Table = ExploreTable as unknown as ConcreteComponent

const meta: Meta = {
  title: 'Domain/Dataset/ExploreTable',
  component: Table,
  args: {
    caption: 'Records of the distribution',
    rowKey: 'scode',
    columns: [
      { key: 'scode', label: 'scode', type: 'string', summary: '142 distinct', bars: [1, 1, 1, 1, 1, 1], mono: true },
      { key: 'municipality', label: 'municipality', type: 'string', summary: '18 distinct', bars: [10, 5, 3, 2, 1.5, 1] },
      { key: 'capacity', label: 'capacity', type: 'number', summary: '12 – 540', bars: [3, 6, 8, 7, 4, 3], align: 'right', mono: true },
      { key: 'mvalidtime', label: 'mvalidtime', type: 'timestamp', summary: 'last 6 min', bars: [1, 1, 2, 3, 6, 10], mono: true },
    ],
    rows: [
      { scode: '105', municipality: 'Bolzano - Bozen', capacity: 540, mvalidtime: '2026-10-20 13:42' },
      { scode: '112', municipality: 'Merano - Meran', capacity: 320, mvalidtime: '2026-10-20 13:41' },
      { scode: '118', municipality: 'Bolzano - Bozen', capacity: 110, mvalidtime: '2026-10-20 13:40' },
    ],
  },
  render: (args) => ({
    components: { Table },
    setup: () => ({ args }),
    template: '<Table v-bind="args"><template #empty>No record matches this query.</template></Table>',
  }),
}

export default meta
type Story = StoryObj

export const Default: Story = { parameters: { showcase: { viewports: [1280, 375] } } }

export const Empty: Story = { args: { rows: [] } }

/** Below 1024px the table scrolls sideways and the first column stays in place. */
export const Narrow: Story = { parameters: { viewport: { defaultViewport: 'mobile' } } }

/** A 420 character NeTEx `valid days` bitstring in one cell: it wraps inside its column; the row stays in the table. */
export const UnbreakableValue: Story = {
  args: {
    columns: [
      { key: 'id', label: 'id', type: 'string', summary: '3 distinct', mono: true },
      { key: 'validDays', label: 'valid days', type: 'string', summary: '3 distinct', mono: true },
      { key: 'mode', label: 'mode', type: 'string', summary: '2 distinct' },
    ],
    rowKey: 'id',
    rows: [
      { id: 'dc-1', validDays: '0000011'.repeat(60), mode: 'bus' },
      { id: 'dc-2', validDays: '1111100'.repeat(60), mode: 'rail' },
      { id: 'dc-3', validDays: '1', mode: 'bus' },
    ],
  },
}

// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import DatasetRowList from './DatasetRowList.vue'

const open = { label: 'Open', tone: 'success' } as const

const meta = {
  title: 'Domain/Catalog/DatasetRowList',
  component: DatasetRowList,
  args: {
    label: 'Datasets in this category',
    items: [
      { id: '1', title: 'Parking real-time availability', href: '#1', tags: [open], distributionCount: 3, formats: ['Content', 'Time series', 'Archive'], updated: 'Updated 4 min ago' },
      { id: '2', title: 'Park and ride sites', href: '#2', tags: [open], distributionCount: 1, formats: ['Content'], alsoIn: 'Public transport', updated: 'Updated 1 day ago' },
      { id: '3', title: 'Private car parks occupancy', href: '#3', tags: [{ label: 'Upon request', tone: 'warning' }], distributionCount: 2, formats: ['Content', 'Archive'], updated: 'Updated 10 min ago' },
    ],
  },
  decorators: [() => ({ template: '<div class="max-w-[602px]"><story /></div>' })],
} satisfies Meta<typeof DatasetRowList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Narrow: Story = { decorators: [() => ({ template: '<div class="w-[320px]"><story /></div>' })] }

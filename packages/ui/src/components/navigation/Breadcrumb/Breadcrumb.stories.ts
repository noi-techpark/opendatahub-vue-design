// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Breadcrumb from './Breadcrumb.vue'

const meta = {
  title: 'Components/Navigation/Breadcrumb',
  component: Breadcrumb,
  args: {
    items: [
      { label: 'Datasets', href: '#datasets' },
      { label: 'Categories', href: '#categories' },
      { label: 'Parking' },
    ],
  },
} satisfies Meta<typeof Breadcrumb>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithBackButton: Story = {
  args: { backHref: '#categories', backLabel: 'Back to categories' },
}

export const Quiet: Story = {
  args: {
    size: 'sm',
    items: [
      { label: 'Datasets', href: '#datasets' },
      { label: 'Mobility', href: '#mobility' },
      { label: 'Parking real-time availability', href: '#parking' },
      { label: 'Stations and occupancy' },
    ],
  },
}

export const LongTrailWraps: Story = {
  decorators: [() => ({ template: '<div class="w-[300px]"><story /></div>' })],
  args: {
    backHref: '#categories',
    items: [
      { label: 'Datasets', href: '#datasets' },
      { label: 'Mobility', href: '#mobility' },
      { label: 'Parking real-time availability', href: '#parking' },
      { label: 'Stations and occupancy' },
    ],
  },
}

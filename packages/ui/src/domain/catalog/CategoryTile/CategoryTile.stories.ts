// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import CategoryTile from './CategoryTile.vue'

const meta = {
  title: 'Domain/Catalog/CategoryTile',
  component: CategoryTile,
  args: { title: 'Mobility', href: '#mobility', countLabel: '98 datasets' },
  decorators: [() => ({ template: '<div class="w-[220px]"><story /></div>' })],
} satisfies Meta<typeof CategoryTile>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const CustomAbbreviation: Story = { args: { title: 'Environment', abbreviation: 'En', countLabel: '41 datasets' } }

export const WithoutCount: Story = { args: { countLabel: undefined } }

// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import CategoryCard from './CategoryCard.vue'

const meta = {
  title: 'Domain/Catalog/CategoryCard',
  component: CategoryCard,
  args: {
    title: 'Parking',
    href: '#parking',
    dataspace: 'Mobility',
    countLabel: '4 datasets',
    examples: [
      { label: 'Parking real-time availability' },
      { label: 'Park and ride sites', alsoIn: 'Public transport' },
      { label: 'On-street parking sensors' },
    ],
  },
  decorators: [() => ({ template: '<div class="w-[394px]"><story /></div>' })],
} satisfies Meta<typeof CategoryCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const TwoExamples: Story = {
  args: { title: 'E-charging stations', examples: [{ label: 'E-charging stations' }, { label: 'Hydrogen refuelling stations' }] },
}

export const NoExamples: Story = { args: { examples: [] } }

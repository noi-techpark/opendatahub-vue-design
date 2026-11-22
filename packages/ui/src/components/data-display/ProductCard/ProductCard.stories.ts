// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ProductCard from './ProductCard.vue'

const meta = {
  title: 'Components/Data display/ProductCard',
  component: ProductCard,
  args: {
    title: 'Parking App',
    href: 'https://opendatahub.com',
    external: true,
    description: 'Find free parking spaces in real time on a map.',
    mediaLabel: 'Web component',
    rating: '4.5 (36 reviews)',
    usage: '2.150 users',
  },
  decorators: [() => ({ template: '<div class="w-[355px]"><story /></div>' })],
} satisfies Meta<typeof ProductCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithoutRating: Story = { args: { rating: undefined, usage: undefined } }

export const CustomMedia: Story = {
  render: (args) => ({
    components: { ProductCard },
    setup: () => ({ args }),
    template: '<ProductCard v-bind="args"><template #media><span class="text-title">P</span></template></ProductCard>',
  }),
}

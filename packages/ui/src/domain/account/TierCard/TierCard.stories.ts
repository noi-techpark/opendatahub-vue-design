// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import TierCard from './TierCard.vue'

const rows = [
  { label: 'Historical data', value: '1.000 days' },
  { label: 'Requests per second', value: '50 RPS' },
  { label: 'Change notifications', value: true },
  { label: 'Intermediation', value: false },
  { label: 'Support', value: true, suffix: '+ SLA' },
]

const meta = {
  title: 'Domain/Account/TierCard',
  component: TierCard,
  args: { name: 'Basic', price: 'free', rows },
  decorators: [() => ({ template: '<div class="max-w-[320px]"><story /></div>' })],
} satisfies Meta<typeof TierCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { args: { name: 'Unregistered' } }

export const Current: Story = { args: { current: true } }

export const Premium: Story = { args: { name: 'Premium', price: 'for a fee' } }

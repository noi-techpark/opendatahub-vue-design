// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import TokenRow from './TokenRow.vue'

const meta = {
  title: 'Domain/Account/TokenRow',
  component: TokenRow,
  args: { name: 'Parking dashboard (prod)', meta: 'expires 03.2027' },
  decorators: [() => ({ template: '<div class="max-w-[360px] border-y border-line py-2.5"><story /></div>' })],
} satisfies Meta<typeof TokenRow>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const ExpiringSoon: Story = { args: { name: 'Upload script', meta: 'expires in 9 days', metaTone: 'danger' } }

export const WithWarning: Story = { args: { name: 'Upload script', meta: undefined, warning: 'Expires in 9 days · unused for 5 months' } }

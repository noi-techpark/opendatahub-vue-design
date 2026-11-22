// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import LocationCard from './LocationCard.vue'

const meta = {
  title: 'Domain/Catalog/LocationCard',
  component: LocationCard,
  args: {
    title: 'P1 Bolzano Centro',
    initial: 'P',
    meta: 'Bolzano - Bozen · 540 spaces',
    source: 'Parking real-time availability',
    sourceHref: '#parking',
  },
  decorators: [() => ({ template: '<div class="w-[295px]"><story /></div>' })],
} satisfies Meta<typeof LocationCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const SourceWithoutLink: Story = { args: { sourceHref: undefined } }

export const MetaOnly: Story = { args: { source: undefined } }

// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import UseCaseCard from './UseCaseCard.vue'

const meta = {
  title: 'Components/Data display/UseCaseCard',
  component: UseCaseCard,
  args: {
    eyebrow: 'Use case · Mobility · Skidata',
    title: 'Data for mobility: Skidata in the Open Data Hub ecosystem',
    description: 'Parking occupancy published as open data and reused by apps and dashboards.',
    href: 'https://opendatahub.com',
    linkLabel: 'Read case study',
    external: true,
  },
  decorators: [() => ({ template: '<div class="w-[430px]"><story /></div>' })],
} satisfies Meta<typeof UseCaseCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithoutDescription: Story = { args: { description: undefined } }

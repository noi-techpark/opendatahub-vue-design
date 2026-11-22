// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import PillLink from './PillLink.vue'

const meta = {
  title: 'Components/Actions/PillLink',
  component: PillLink,
  args: { href: '#parking' },
  render: (args) => ({
    components: { PillLink },
    setup: () => ({ args }),
    template: '<PillLink v-bind="args">Parking occupancy</PillLink>',
  }),
} satisfies Meta<typeof PillLink>

export default meta
type Story = StoryObj<typeof meta>

export const Medium: Story = {}

export const Small: Story = { args: { size: 'sm' } }

// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import TypeBadge from './TypeBadge.vue'

const meta = {
  title: 'Domain/Dataset/TypeBadge',
  component: TypeBadge,
  args: { type: 'string' },
} satisfies Meta<typeof TypeBadge>

export default meta
type Story = StoryObj<typeof meta>

export const Text: Story = {}

export const Number: Story = { args: { type: 'number?' } }

export const Other: Story = { args: { type: 'timestamp' } }

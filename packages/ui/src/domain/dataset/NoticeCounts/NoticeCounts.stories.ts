// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import NoticeCounts from './NoticeCounts.vue'

const meta = {
  title: 'Domain/Dataset/NoticeCounts',
  component: NoticeCounts,
  args: { errors: 0, warnings: 1, info: 2 },
} satisfies Meta<typeof NoticeCounts>

export default meta
type Story = StoryObj<typeof meta>

export const Clean: Story = {}

export const WithErrors: Story = { args: { errors: 2, warnings: 3, info: 2 } }

export const None: Story = { args: { errors: 0, warnings: 0, info: 0 } }

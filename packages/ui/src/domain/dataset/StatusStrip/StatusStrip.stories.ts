// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StatusStrip from './StatusStrip.vue'

const meta = {
  title: 'Domain/Dataset/StatusStrip',
  component: StatusStrip,
  args: {
    label: 'Last 24 hours in blocks of 30 minutes; amber blocks missed the rule',
    blocks: Array.from({ length: 48 }, (_, i) => ([29, 30, 31, 32, 38, 41, 43, 45, 46, 47].includes(i) ? 'missed' : 'met')),
    startLabel: '24 h ago',
    caption: 'Each block is 30 minutes · amber: rule missed',
    endLabel: 'now',
  },
} satisfies Meta<typeof StatusStrip>

export default meta
type Story = StoryObj<typeof meta>

export const Unstable: Story = {}

export const Stable: Story = { args: { blocks: Array.from({ length: 48 }, () => 'met' as const) } }

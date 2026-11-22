// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Avatar from './Avatar.vue'

const meta = {
  title: 'Components/Data display/Avatar',
  component: Avatar,
  args: { initials: 'AB' },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    tone: { control: 'inline-radio', options: ['success', 'dark', 'outline'] },
  },
} satisfies Meta<typeof Avatar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Small: Story = { args: { size: 'sm' } }

export const Team: Story = { args: { initials: 'ODH', tone: 'dark', size: 'lg', label: 'Open Data Hub team' } }

export const Provider: Story = { args: { initials: 'BR', tone: 'outline', size: 'lg', label: 'Beratungsring' } }

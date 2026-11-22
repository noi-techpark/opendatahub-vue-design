// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import NotificationList from './NotificationList.vue'

const meta = {
  title: 'Components/Feedback/NotificationList',
  component: NotificationList,
  args: {
    unreadCount: 2,
    items: [
      { id: '1', title: 'E-charging stations · Threshold crossed', detail: 'available = 0 in Merano · 2 hours ago', unread: true },
      { id: '2', title: 'Malyn city public transport · Data outage', detail: 'Trip Updates not updated for 40 min · yesterday', unread: true },
      { id: '3', title: 'Parking real-time availability · Schema change', detail: 'Field smetadata.municipality added · 3 days ago' },
    ],
  },
  decorators: [() => ({ template: '<div class="w-[380px] rounded-control border border-line-strong"><story /></div>' })],
} satisfies Meta<typeof NotificationList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const AllRead: Story = { args: { unreadCount: 0, items: [{ id: '3', title: 'Parking real-time availability · Schema change', detail: 'Field smetadata.municipality added · 3 days ago' }] } }

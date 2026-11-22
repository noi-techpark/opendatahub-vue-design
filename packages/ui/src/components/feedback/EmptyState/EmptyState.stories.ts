// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Bell } from '@lucide/vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Button from '../../actions/Button/Button.vue'
import EmptyState from './EmptyState.vue'

const meta = {
  title: 'Components/Feedback/EmptyState',
  component: EmptyState,
  render: () => ({
    components: { EmptyState, Button, Bell },
    template: `
      <EmptyState>
        <template #icon><Bell /></template>
        No notifications yet. Open a bookmarked dataset and choose Notifications.
        <template #action><Button variant="link" href="#" class="font-bold">Go to Bookmarks</Button></template>
      </EmptyState>`,
  }),
} satisfies Meta<typeof EmptyState>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

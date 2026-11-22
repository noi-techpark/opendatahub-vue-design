// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import NotificationChooser from '../NotificationChooser/NotificationChooser.vue'
import { ref } from 'vue'
import BookmarkActions from './BookmarkActions.vue'

const meta = {
  title: 'Domain/Dataset/BookmarkActions',
  component: BookmarkActions,
  args: { notificationCount: 4 },
} satisfies Meta<typeof BookmarkActions>

export default meta
type Story = StoryObj<typeof meta>

export const NotBookmarked: Story = {
  render: (args) => ({ components: { BookmarkActions }, setup: () => ({ args, on: ref(false) }), template: '<BookmarkActions v-bind="args" v-model:bookmarked="on" />' }),
}

export const Bookmarked: Story = {
  render: (args) => ({
    components: { BookmarkActions, NotificationChooser },
    setup: () => ({ args, on: ref(true), selected: ref(['schema']) }),
    template: `
      <div class="min-h-[480px]">
        <BookmarkActions v-bind="args" v-model:bookmarked="on">
          <template #notifications>
            <NotificationChooser
              v-model:selected="selected"
              :choices="[{ id: 'schema', label: 'Schema change', description: 'Fields added, removed or retyped' }]"
            />
          </template>
        </BookmarkActions>
      </div>`,
  }),
}

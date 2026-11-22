// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Bookmark, Database, KeyRound } from '@lucide/vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ActionList from './ActionList.vue'

const meta = {
  title: 'Components/Navigation/ActionList',
  component: ActionList,
  args: {
    items: [
      { title: 'Explore datasets', description: 'Open data needs no token to browse or download.', href: '#', icon: Database },
      { title: 'Bookmark what you use', description: 'Find it again in your account and get notified of changes.', href: '#', icon: Bookmark },
      { title: 'Calling the APIs from code?', description: 'Create a token when you need one, in Credentials & tokens.', href: '#', icon: KeyRound },
    ],
  },
  render: (args) => ({
    components: { ActionList },
    setup: () => ({ args }),
    template: '<div class="w-[488px] max-w-full"><ActionList v-bind="args" /></div>',
  }),
} satisfies Meta<typeof ActionList>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const WithoutIcons: Story = {
  args: { items: [{ title: 'Profile' }, { title: 'Credentials & tokens', description: 'Create and revoke tokens.' }] },
}

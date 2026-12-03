// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { House } from '@lucide/vue'
import AccountNav from './AccountNav.vue'
import type { AccountNavGroup } from './AccountNav.vue'

const groups: AccountNavGroup[] = [
  { id: 'main', items: [{ id: 'home', label: 'Home', href: '#home', icon: House, current: true }] },
  {
    id: 'tools',
    label: 'My tools',
    items: [
      { id: 'db', label: 'Data Browser', href: '#db', external: true, badge: 'DB' },
      { id: 'an', label: 'Analytics', href: '#an', external: true, badge: 'AN' },
    ],
  },
  {
    id: 'admin',
    label: 'Account administration',
    items: [
      { id: 'profile', label: 'Profile', href: '#profile' },
      { id: 'credentials', label: 'Credentials & tokens', href: '#credentials' },
      { id: 'bookmarks', label: 'Bookmarks', later: true },
      { id: 'notifications', label: 'Notifications', later: true },
      { id: 'webhooks', label: 'Webhooks', later: true, nested: true },
      { id: 'saved', label: 'Saved queries', href: '#saved' },
    ],
  },
]

const meta = {
  title: 'Domain/Account/AccountNav',
  component: AccountNav,
  args: { groups, user: { name: 'Anna Bauer', initials: 'AB', summary: 'Basic access · Individual' } },
  decorators: [() => ({ template: '<div class="w-[264px]"><story /></div>' })],
  render: (args) => ({
    components: { AccountNav },
    setup: () => ({ args }),
    template: `
      <AccountNav v-bind="args">
        <template #footer>
          <p class="text-body text-ink-muted">Documentation</p>
          <p class="mt-2 text-body font-bold">Send a request</p>
        </template>
      </AccountNav>`,
  }),
} satisfies Meta<typeof AccountNav>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const LaterItemCurrent: Story = {
  args: {
    groups: groups.map((g) => ({
      ...g,
      items: g.items.map((i) => ({ ...i, current: i.id === 'notifications' })),
    })),
  },
}

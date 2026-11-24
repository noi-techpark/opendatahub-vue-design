// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import AppHeader from './AppHeader.vue'
import Button from '../../actions/Button/Button.vue'
import NotificationList from '../../feedback/NotificationList/NotificationList.vue'

const navItems = [
  { label: 'Datasets', href: '#datasets', current: true },
  { label: 'Documentation', href: '#docs' },
  { label: 'Pricing', href: '#pricing' },
]

const meta = {
  title: 'Components/Navigation/AppHeader',
  component: AppHeader,
  parameters: { layout: 'fullscreen', showcase: { height: 420, viewports: [1280, 375] } },
  args: { productName: 'Data / Platform', navItems },
  render: (args) => ({
    components: { AppHeader, Button },
    setup: () => ({ args }),
    template: `
      <AppHeader v-bind="args">
        <template #actions="{ placement }">
          <template v-if="placement === 'bar'">
            <a href="https://opendatahub.com" class="text-ui text-ink-muted hover:text-ink">opendatahub.com ↗</a>
            <Button variant="ghost">Send a request</Button>
            <Button variant="ghost">Log in</Button>
            <Button variant="primary">Register</Button>
          </template>
          <template v-else>
            <Button variant="ghost" block>Send a request</Button>
            <Button variant="ghost" block>Log in</Button>
            <Button variant="primary" size="lg" block>Register</Button>
            <a href="https://opendatahub.com" class="mt-2 text-ui text-ink-muted">opendatahub.com ↗</a>
          </template>
        </template>
      </AppHeader>`,
  }),
} satisfies Meta<typeof AppHeader>

export default meta
type Story = StoryObj<typeof meta>

export const Desktop: Story = { globals: { viewport: { value: 'desktop', isRotated: false } } }

export const Tablet: Story = { globals: { viewport: { value: 'tablet', isRotated: false } } }

export const Mobile: Story = { globals: { viewport: { value: 'mobile', isRotated: false } } }

export const SignedIn: Story = {
  args: { user: { name: 'Anna Bauer', initials: 'AB' }, notificationCount: 2 },
  render: (args) => ({
    components: { AppHeader, NotificationList },
    setup: () => ({ args }),
    template: `
      <AppHeader v-bind="args">
        <template #actions="{ placement }">
          <a v-if="placement === 'bar'" href="#" class="text-ui font-semibold">Send a request</a>
          <a v-else href="#" class="flex min-h-touch items-center text-ui font-semibold">Send a request</a>
        </template>
        <template #notifications>
          <NotificationList
            :unread-count="2"
            :items="[
              { id: '1', title: 'E-charging stations · Threshold crossed', detail: 'available = 0 in Merano · 2 hours ago', unread: true },
              { id: '2', title: 'Parking real-time availability · Schema change', detail: 'Field smetadata.municipality added · 3 days ago' },
            ]"
          />
        </template>
      </AppHeader>`,
  }),
}

export const SignedInMobile: Story = {
  ...SignedIn,
  globals: { viewport: { value: 'mobile', isRotated: false } },
}

export const AccountMenu: Story = {
  args: { user: { name: 'Anna Bauer', initials: 'AB' }, signOutLabel: 'Sign out', profileLabel: 'Profile', accountHref: '#account' },
  render: (args) => ({
    components: { AppHeader },
    setup: () => ({ args }),
    template: '<AppHeader v-bind="args" />',
  }),
}

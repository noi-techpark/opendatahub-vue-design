// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import EnvironmentTag from '../../../components/data-display/EnvironmentTag/EnvironmentTag.vue'
import AccountShell from './AccountShell.vue'

const meta = {
  title: 'Domain/Account/AccountShell',
  component: AccountShell,
  parameters: { layout: 'fullscreen', showcase: { height: 640, viewports: [1280, 375] } },
  args: {
    productName: 'Data / Platform',
    user: { name: 'Anna Bauer', initials: 'AB' },
    userSummary: 'Basic access · Individual',
    currentLabel: 'Profile',
    notificationCount: 2,
    groups: [
      { id: 'main', items: [{ id: 'overview', label: 'Overview', href: '#overview' }] },
      { id: 'admin', label: 'Account administration', items: [{ id: 'profile', label: 'Profile', href: '#profile', current: true }, { id: 'credentials', label: 'Credentials & tokens', href: '#credentials' }] },
    ],
  },
  render: (args) => ({
    components: { AccountShell },
    setup: () => ({ args }),
    template: '<AccountShell v-bind="args"><h1 class="text-title-xl">Content area</h1><p class="mt-3 text-body-lg text-ink-muted">Below lg the sidebar opens from the button under the header.</p></AccountShell>',
  }),
} satisfies Meta<typeof AccountShell>

export default meta
type Story = StoryObj<typeof meta>

export const Desktop: Story = { globals: { viewport: { value: 'desktop', isRotated: false } } }

export const Tablet: Story = { globals: { viewport: { value: 'tablet', isRotated: false } } }

export const Mobile: Story = { globals: { viewport: { value: 'mobile', isRotated: false } } }

export const WithEnvironment: Story = {
  globals: { viewport: { value: 'desktop', isRotated: false } },
  render: (args) => ({
    components: { AccountShell, EnvironmentTag },
    setup: () => ({ args }),
    template: '<AccountShell v-bind="args"><template #environment><EnvironmentTag>TESTING</EnvironmentTag></template><h1 class="text-title-xl">Content area</h1></AccountShell>',
  }),
}

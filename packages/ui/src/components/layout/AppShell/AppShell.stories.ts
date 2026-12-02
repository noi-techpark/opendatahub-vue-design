// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Button from '../../actions/Button/Button.vue'
import EnvironmentTag from '../../data-display/EnvironmentTag/EnvironmentTag.vue'
import SaveFailedNotice from '../../feedback/SaveFailedNotice/SaveFailedNotice.vue'
import LanguagePicker from '../../navigation/LanguagePicker/LanguagePicker.vue'
import SiteFooter from '../../navigation/SiteFooter/SiteFooter.vue'
import UserMenu from '../../navigation/UserMenu/UserMenu.vue'
import PageHeader from '../PageHeader/PageHeader.vue'
import AppShell from './AppShell.vue'

const meta = {
  title: 'Components/Layout/AppShell',
  component: AppShell,
  parameters: { layout: 'fullscreen', showcase: { height: 420, viewports: [1280, 375] } },
  args: {
    productName: 'Open Data Hub / Console',
    navItems: [
      { label: 'Overview', href: '#overview', current: true },
      { label: 'Tokens', href: '#tokens' },
    ],
  },
  render: (args) => ({
    components: { AppShell, Button, EnvironmentTag, LanguagePicker, PageHeader, UserMenu },
    setup: () => ({
      args,
      user: { name: 'Edda Editor', initials: 'EE' },
      languages: [
        { value: 'en', label: 'English' },
        { value: 'it', label: 'Italiano' },
      ],
    }),
    template: `
      <AppShell v-bind="args">
        <template #actions="{ placement }">
          <LanguagePicker label="Language" :options="languages" model-value="en" />
          <UserMenu :placement="placement" :user="user" account-href="#account" />
        </template>
        <div class="px-4 py-8 sm:px-6 lg:px-10">
          <PageHeader title="Overview" description="What the console shows after the sign-in." />
        </div>
      </AppShell>`,
  }),
} satisfies Meta<typeof AppShell>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithEnvironment: Story = {
  render: (args) => ({
    components: { AppShell, EnvironmentTag, PageHeader },
    setup: () => ({ args }),
    template: `
      <AppShell v-bind="args">
        <template #environment><EnvironmentTag>TESTING</EnvironmentTag></template>
        <div class="px-4 py-8 sm:px-6 lg:px-10"><PageHeader title="Overview" /></div>
      </AppShell>`,
  }),
}

export const WithNoticeAndFooter: Story = {
  render: (args) => ({
    components: { AppShell, PageHeader, SaveFailedNotice, SiteFooter },
    setup: () => ({ args }),
    template: `
      <AppShell v-bind="args">
        <template #notices>
          <SaveFailedNotice message="Your language could not be saved." retry-label="Try again" />
        </template>
        <div class="px-4 py-8 sm:px-6 lg:px-10"><PageHeader title="Overview" /></div>
        <template #footer>
          <SiteFooter tagline="A project by NOI Techpark" :groups="[]" />
        </template>
      </AppShell>`,
  }),
}

export const Fill: Story = {
  args: { fill: true },
  render: (args) => ({
    components: { AppShell },
    setup: () => ({ args, rows: Array.from({ length: 60 }, (_, index) => `Series ${index + 1}`) }),
    template: `
      <AppShell v-bind="args">
        <div class="flex min-h-0 flex-1">
          <ul class="relative w-56 shrink-0 overflow-y-auto border-r border-line p-3">
            <li v-for="row in rows" :key="row">
              <label class="flex items-center gap-2 py-1">
                <input type="checkbox" class="sr-only" />
                {{ row }}
              </label>
            </li>
          </ul>
          <div class="relative min-w-0 flex-1 overflow-y-auto p-6">
            <p v-for="row in rows" :key="row" class="py-2">{{ row }}</p>
          </div>
        </div>
      </AppShell>`,
  }),
}

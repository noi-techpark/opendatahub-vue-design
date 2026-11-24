// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import EnvironmentTag from '../../data-display/EnvironmentTag/EnvironmentTag.vue'
import LanguageSwitch from '../../navigation/LanguageSwitch/LanguageSwitch.vue'
import SiteFooter from '../../navigation/SiteFooter/SiteFooter.vue'
import PageHeader from '../PageHeader/PageHeader.vue'
import SiteShell from './SiteShell.vue'

const meta = {
  title: 'Components/Layout/SiteShell',
  component: SiteShell,
  parameters: { layout: 'fullscreen', showcase: { height: 420, viewports: [1280, 375] } },
  args: {
    productName: 'Data / Platform',
    navItems: [
      { label: 'Datasets', href: '#datasets', current: true },
      { label: 'About', href: 'https://opendatahub.com' },
      { label: 'API docs', href: 'https://docs.opendatahub.com' },
    ],
    externalLink: { label: 'opendatahub.com ↗', href: 'https://opendatahub.com' },
    requestLink: { label: 'Send a request', href: '#request' },
    signInLink: { label: 'Log in', href: '#login' },
    registerLink: { label: 'Register', href: '#register' },
  },
  render: (args) => ({
    components: { SiteShell, PageHeader },
    setup: () => ({ args }),
    template: `
      <SiteShell v-bind="args">
        <div class="px-4 py-8 sm:px-6 lg:px-10"><PageHeader title="Datasets" /></div>
      </SiteShell>`,
  }),
} satisfies Meta<typeof SiteShell>

export default meta
type Story = StoryObj<typeof meta>

export const Anonymous: Story = {}

export const SignedIn: Story = {
  args: { user: { name: 'Anna Bauer', initials: 'AB' }, accountHref: '#profile' },
}

export const WithEnvironmentAndLanguage: Story = {
  render: (args) => ({
    components: { SiteShell, EnvironmentTag, LanguageSwitch, PageHeader, SiteFooter },
    setup: () => ({
      args,
      languages: [
        { value: 'en', label: 'English' },
        { value: 'it', label: 'Italiano' },
      ],
    }),
    template: `
      <SiteShell v-bind="args">
        <template #environment><EnvironmentTag>TESTING</EnvironmentTag></template>
        <template #header-actions><LanguageSwitch label="Language" :options="languages" model-value="en" /></template>
        <div class="px-4 py-8 sm:px-6 lg:px-10"><PageHeader title="Datasets" /></div>
        <template #footer><SiteFooter tagline="A project by NOI Techpark" :groups="[]" /></template>
      </SiteShell>`,
  }),
}

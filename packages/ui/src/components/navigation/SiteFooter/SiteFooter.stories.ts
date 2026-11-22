// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import SiteFooter from './SiteFooter.vue'

const meta = {
  title: 'Components/Navigation/SiteFooter',
  component: SiteFooter,
  parameters: { layout: 'fullscreen', showcase: { viewports: [1280, 375] } },
  args: {
    tagline: 'A project by NOI Techpark',
    groups: [
      { title: 'Platform', links: [{ label: 'Datasets', href: '#datasets' }, { label: 'API docs', href: '#docs' }] },
      {
        title: 'Tools',
        links: [
          { label: 'Data Browser', href: 'https://databrowser.opendatahub.com', external: true },
          { label: 'Analytics', href: 'https://analytics.opendatahub.com', external: true },
          { label: 'opendatahub.com', href: 'https://opendatahub.com', external: true },
        ],
      },
      {
        title: 'Support',
        links: [
          { label: 'Send a request', href: '#request', emphasis: true },
          { label: 'help@opendatahub.com', href: 'mailto:help@opendatahub.com' },
          { label: 'Privacy', href: '#privacy' },
          { label: 'Terms of use', href: '#terms' },
        ],
      },
    ],
  },
} satisfies Meta<typeof SiteFooter>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithoutTagline: Story = { args: { tagline: undefined } }

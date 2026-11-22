// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import TabNav from './TabNav.vue'

const meta = {
  title: 'Components/Navigation/TabNav',
  component: TabNav,
  args: {
    label: 'Distribution sections',
    items: [
      { label: 'Overview', href: '#overview', current: true },
      { label: 'Explore data', href: '#explore' },
      { label: 'Schema', href: '#schema' },
      { label: 'Field Inspector', href: '#inspector' },
      { label: 'JSON', href: '#json' },
      { label: 'Map', href: '#map' },
      { label: 'Files & versions', href: '#files' },
    ],
  },
} satisfies Meta<typeof TabNav>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithCounts: Story = {
  args: {
    items: [
      { label: 'Datasets', href: '#a', count: 47, current: true },
      { label: 'Configured views', href: '#b', count: 3 },
    ],
  },
}

/** Below 640px the strip scrolls and the current tab is brought into view. */
export const Scrolling: Story = { parameters: { viewport: { defaultViewport: 'mobile' } } }

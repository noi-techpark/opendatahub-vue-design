// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import SectionNav from './SectionNav.vue'

const meta = {
  title: 'Components/Navigation/SectionNav',
  component: SectionNav,
  args: {
    label: 'Sections',
    items: [
      { label: 'Identity', href: '#identity' },
      { label: 'Texts', href: '#texts' },
      { label: 'Classification', href: '#classification' },
      { label: 'Distributions', href: '#distributions' },
    ],
  },
  render: (args) => ({
    components: { SectionNav },
    setup: () => ({ args }),
    template: '<div class="w-52"><SectionNav v-bind="args" /></div>',
  }),
} satisfies Meta<typeof SectionNav>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithCurrentSection: Story = {
  args: {
    items: [
      { label: 'Identity', href: '#identity' },
      { label: 'Texts', href: '#texts', current: true },
      { label: 'Classification', href: '#classification' },
      { label: 'Distributions', href: '#distributions' },
    ],
  },
}

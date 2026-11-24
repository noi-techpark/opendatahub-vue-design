// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import UserMenu from './UserMenu.vue'

const tools = [
  { id: 'catalog', label: 'Catalog backoffice', url: 'https://backoffice.example/catalog' },
  { id: 'console', label: 'Console', url: 'https://console.example' },
]

const meta = {
  title: 'Components/Navigation/UserMenu',
  component: UserMenu,
  parameters: { showcase: { height: 280 } },
  args: {
    placement: 'bar',
    user: { name: 'Edda Editor', initials: 'EE' },
    tools,
    accountHref: 'https://account.example',
    signedInLabel: 'Signed in as Edda Editor',
  },
  argTypes: { placement: { control: 'inline-radio', options: ['bar', 'menu'] } },
  decorators: [() => ({ template: '<div class="flex min-h-[240px] justify-end p-4"><story /></div>' })],
} satisfies Meta<typeof UserMenu>

export default meta
type Story = StoryObj<typeof meta>

export const Bar: Story = {}

export const Menu: Story = { args: { placement: 'menu' } }

export const Anonymous: Story = { args: { user: undefined } }

export const WithoutTools: Story = { args: { tools: [] } }

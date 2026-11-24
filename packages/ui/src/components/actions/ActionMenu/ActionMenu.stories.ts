// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ActionMenu from './ActionMenu.vue'

const meta = {
  title: 'Components/Actions/ActionMenu',
  component: ActionMenu,
  parameters: { showcase: { height: 220 } },
  args: {
    label: 'Actions for Thesis notebook',
    items: [
      { value: 'open', label: 'Open' },
      { value: 'rename', label: 'Rename' },
      { value: 'remove', label: 'Remove', tone: 'danger', separated: true },
    ],
  },
  argTypes: { orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] } },
  decorators: [() => ({ template: '<div class="flex min-h-[200px] justify-end p-4"><story /></div>' })],
} satisfies Meta<typeof ActionMenu>

export default meta
type Story = StoryObj<typeof meta>

export const Vertical: Story = {}

export const Horizontal: Story = { args: { orientation: 'horizontal' } }

export const WithLinks: Story = {
  args: {
    items: [
      { value: 'open', label: 'Open in the catalog', href: 'https://opendatahub.com' },
      { value: 'docs', label: 'Documentation', href: 'https://docs.opendatahub.com' },
      { value: 'remove', label: 'Remove', tone: 'danger', separated: true },
    ],
  },
}

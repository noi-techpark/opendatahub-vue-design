// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import LinkBlock from './LinkBlock.vue'

const meta = {
  title: 'Components/Actions/LinkBlock',
  component: LinkBlock,
  args: { label: 'Hotels in Merano', href: 'https://databrowser.opendatahub.com/dataset/table/tourism/Accommodation' },
  render: (args) => ({
    components: { LinkBlock },
    setup: () => ({ args }),
    template: '<div class="h-32 max-w-[320px]"><LinkBlock v-bind="args" /></div>',
  }),
} satisfies Meta<typeof LinkBlock>

export default meta
type Story = StoryObj<typeof meta>

export const ButtonOnly: Story = {}

export const WithTitleAndNote: Story = {
  args: { title: 'Accommodation', note: 'tourism/Accommodation, filtered' },
}

export const Internal: Story = { args: { external: false, href: '/credentials', label: 'Your tokens' } }

export const WithoutAddress: Story = { args: { href: undefined, title: 'Accommodation' } }

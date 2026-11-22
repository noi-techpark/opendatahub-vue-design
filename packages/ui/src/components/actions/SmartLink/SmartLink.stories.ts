// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import SmartLink from './SmartLink.vue'

const meta = {
  title: 'Components/Actions/SmartLink',
  component: SmartLink,
  args: { href: '/datasets' },
  render: (args) => ({
    components: { SmartLink },
    setup: () => ({ args }),
    template: '<SmartLink v-bind="args" class="font-bold underline underline-offset-2">Open Data Hub</SmartLink>',
  }),
} satisfies Meta<typeof SmartLink>

export default meta
type Story = StoryObj<typeof meta>

/** Without `provideLinkComponent` every link is a plain anchor; an app that provides RouterLink routes internal paths. */
export const Internal: Story = {}

export const External: Story = { args: { href: 'https://opendatahub.com', target: '_blank' } }

export const Mail: Story = { args: { href: 'mailto:help@opendatahub.com' } }

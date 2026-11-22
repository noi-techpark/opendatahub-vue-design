// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import InlineNotice from './InlineNotice.vue'

const meta = {
  title: 'Components/Feedback/InlineNotice',
  component: InlineNotice,
  args: { actionLabel: 'Show them', actionHref: '#' },
  render: (args) => ({
    components: { InlineNotice },
    setup: () => ({ args }),
    template: '<InlineNotice v-bind="args">17 deprecated or archived datasets are hidden.</InlineNotice>',
  }),
} satisfies Meta<typeof InlineNotice>

export default meta
type Story = StoryObj<typeof meta>

export const WithLink: Story = {}

export const WithButton: Story = { args: { actionHref: undefined } }

export const TextOnly: Story = { args: { actionLabel: undefined } }

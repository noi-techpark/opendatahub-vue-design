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

/** With `actionHref` the action is a link that navigates. */
export const LinkAction: Story = {}

/**
 * Without `actionHref` the action is a `<button>` that emits `action`, for in-page changes such as
 * revealing hidden results. It is drawn like the link on purpose: Figma uses one inline action style.
 */
export const InPageAction: Story = { args: { actionHref: undefined } }

export const TextOnly: Story = { args: { actionLabel: undefined } }

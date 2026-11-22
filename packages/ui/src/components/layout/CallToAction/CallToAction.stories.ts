// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Button from '../../actions/Button/Button.vue'
import CallToAction from './CallToAction.vue'

const meta = {
  title: 'Components/Layout/CallToAction',
  component: CallToAction,
  parameters: { showcase: { viewports: [1280, 375] } },
  args: {
    title: 'Start using the data',
    description:
      'Most datasets work without a key. Register for free with just an email. When you need it, create a token for 1.000 days of history and 50 requests per second.',
  },
  render: (args) => ({
    components: { CallToAction, Button },
    setup: () => ({ args }),
    template: `
      <CallToAction v-bind="args">
        <template #actions>
          <Button variant="primary" size="lg" href="#register">Register for free</Button>
          <Button size="lg" href="#docs">Read the API docs</Button>
        </template>
      </CallToAction>`,
  }),
} satisfies Meta<typeof CallToAction>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const TitleOnly: Story = { args: { description: undefined } }

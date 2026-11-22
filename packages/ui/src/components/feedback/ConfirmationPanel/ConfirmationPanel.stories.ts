// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Mail } from '@lucide/vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Button from '../../actions/Button/Button.vue'
import ConfirmationPanel from './ConfirmationPanel.vue'
import SummaryList from '../../data-display/SummaryList/SummaryList.vue'

const meta = {
  title: 'Components/Feedback/ConfirmationPanel',
  component: ConfirmationPanel,
  args: { title: 'Request sent' },
  render: (args) => ({
    components: { ConfirmationPanel, SummaryList, Button },
    setup: () => ({ args }),
    template: `
      <div class="w-[620px] max-w-full">
        <ConfirmationPanel v-bind="args">
          <SummaryList variant="plain" :items="[{ label: 'Request number', value: 'REQ-2026-0148' }, { label: 'Subject', value: 'Dataset access · Traffic counters' }]" />
          <template #actions>
            <Button variant="primary" size="lg">View request</Button>
            <Button size="lg">Back to dataset</Button>
          </template>
        </ConfirmationPanel>
      </div>`,
  }),
} satisfies Meta<typeof ConfirmationPanel>

export default meta
type Story = StoryObj<typeof meta>

export const Card: Story = {}

export const Plain: Story = {
  args: { title: 'Check your inbox', variant: 'plain', eyebrow: 'Next screen' },
  render: (args) => ({
    components: { ConfirmationPanel, Mail },
    setup: () => ({ args }),
    template: `
      <div class="w-[460px] max-w-full">
        <ConfirmationPanel v-bind="args">
          <template #icon><Mail /></template>
          We sent a link to anna.bauer@example.com. Open it to confirm your email and sign in.
          <template #actions><a href="#" class="text-body underline">Send the link again</a></template>
        </ConfirmationPanel>
      </div>`,
  }),
}

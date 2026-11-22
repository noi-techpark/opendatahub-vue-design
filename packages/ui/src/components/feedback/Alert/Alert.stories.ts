// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Alert from './Alert.vue'

const meta = {
  title: 'Components/Feedback/Alert',
  component: Alert,
  argTypes: { tone: { control: 'inline-radio', options: ['info', 'success', 'warning', 'danger'] } },
  render: (args) => ({
    components: { Alert },
    setup: () => ({ args }),
    template: `
      <div class="w-[600px] max-w-full">
        <Alert v-bind="args">You already have an open request on this dataset · <a href="#" class="font-bold underline underline-offset-2">View it</a></Alert>
      </div>`,
  }),
} satisfies Meta<typeof Alert>

export default meta
type Story = StoryObj<typeof meta>

export const Info: Story = {}

export const Tones: Story = {
  render: () => ({
    components: { Alert },
    template: `
      <div class="flex w-[600px] max-w-full flex-col gap-3">
        <Alert>Your session expires in 5 minutes.</Alert>
        <Alert tone="success" title="Email confirmed">You can now sign in.</Alert>
        <Alert tone="warning" title="Password expires soon">Choose a new one within 7 days.</Alert>
        <Alert tone="danger" title="We could not sign you in">The email or the password is not correct.</Alert>
      </div>`,
  }),
}

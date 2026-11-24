// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import Button from '../../actions/Button/Button.vue'
import SessionExpired from './SessionExpired.vue'

const meta = {
  title: 'Components/Feedback/SessionExpired',
  component: SessionExpired,
  parameters: { showcase: { height: 420 } },
  args: {
    open: true,
    title: 'Your session ended',
    message: 'Sign in again to continue where you left off.',
    signInAgainLabel: 'Sign in again',
    signOutLabel: 'Sign out',
    closeLabel: 'Close',
  },
  render: (args) => ({
    components: { SessionExpired, Button },
    setup: () => ({ args, open: ref(args.open) }),
    template: `
      <div>
        <Button @click="open = !open">{{ open ? 'Sign in again elsewhere' : 'Expire the session' }}</Button>
        <SessionExpired v-bind="args" :open="open" @sign-in-again="open = false" @sign-out="open = false" />
      </div>`,
  }),
} satisfies Meta<typeof SessionExpired>

export default meta
type Story = StoryObj<typeof meta>

export const Dialog: Story = {}

export const WithFailure: Story = { args: { failure: 'The sign-in window was closed.' } }

export const Working: Story = { args: { working: true } }

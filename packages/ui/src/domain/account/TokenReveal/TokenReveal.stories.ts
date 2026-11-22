// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import Button from '../../../components/actions/Button/Button.vue'
import TokenReveal from './TokenReveal.vue'

const meta = {
  title: 'Domain/Account/TokenReveal',
  component: TokenReveal,
  parameters: { showcase: { height: 560 } },
  args: {
    value: 'odh_fg_8sKq2LmTzW4rNcY0pQx',
    name: 'Parking dashboard (staging)',
    permission: 'Fine-grained',
    expires: '05.11.2027',
  },
  render: (args) => ({
    components: { TokenReveal, Button },
    setup: () => ({ args, open: ref(true) }),
    template: `
      <div>
        <Button @click="open = true">Show token</Button>
        <TokenReveal v-bind="args" v-model:open="open" />
      </div>`,
  }),
} satisfies Meta<typeof TokenReveal>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const ReadWrite: Story = { args: { permission: 'Read-write', permissionTone: 'warning' } }

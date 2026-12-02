// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import TimeField from './TimeField.vue'

const meta = {
  title: 'Components/Forms/TimeField',
  component: TimeField,
  args: { label: 'Start time' },
  render: (args) => ({
    components: { TimeField },
    setup: () => ({ args, time: ref(args.modelValue ?? '14:30') }),
    template: `
      <div class="flex items-center gap-3">
        <TimeField v-bind="args" v-model="time" />
        <span class="text-body-sm text-ink-muted">Value: {{ time || 'empty' }}</span>
      </div>
    `,
  }),
} satisfies Meta<typeof TimeField>

export default meta
type Story = StoryObj<typeof meta>

/** Type the digits, or step the hour and the minute with the up and down arrows. */
export const Default: Story = {}

export const Invalid: Story = { args: { invalid: true } }

export const Disabled: Story = { args: { disabled: true } }

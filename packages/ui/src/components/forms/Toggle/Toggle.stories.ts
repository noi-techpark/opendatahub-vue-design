// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import Toggle from './Toggle.vue'

const meta = {
  title: 'Components/Forms/Toggle',
  component: Toggle,
  args: { label: 'Email notifications' },
  render: (args) => ({
    components: { Toggle },
    setup: () => ({ args, on: ref(args.modelValue ?? false) }),
    template: '<Toggle v-bind="args" v-model="on" />',
  }),
} satisfies Meta<typeof Toggle>

export default meta
type Story = StoryObj<typeof meta>

export const Off: Story = {}

export const On: Story = { args: { modelValue: true } }

export const Disabled: Story = { args: { disabled: true, modelValue: true } }

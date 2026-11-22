// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import PasswordInput from './PasswordInput.vue'

const meta = {
  title: 'Components/Forms/PasswordInput',
  component: PasswordInput,
  render: (args) => ({
    components: { PasswordInput },
    setup: () => ({ args, value: ref('correct horse') }),
    template: '<div class="w-[386px]"><PasswordInput v-bind="args" v-model="value" aria-label="Password" autocomplete="current-password" /></div>',
  }),
} satisfies Meta<typeof PasswordInput>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Invalid: Story = { args: { invalid: true } }

export const LocalisedLabels: Story = { args: { showLabel: 'Mostra password', hideLabel: 'Nascondi password' } }

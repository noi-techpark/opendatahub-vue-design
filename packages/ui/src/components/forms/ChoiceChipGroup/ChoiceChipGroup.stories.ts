// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import ChoiceChipGroup from './ChoiceChipGroup.vue'

const meta = {
  title: 'Components/Forms/ChoiceChipGroup',
  component: ChoiceChipGroup,
  args: {
    label: 'Presets',
    options: [
      { value: 'read-only', label: 'Read-only' },
      { value: 'streams', label: 'Real-time streams' },
      { value: 'read-write', label: 'Read-write' },
      { value: 'full', label: 'Full access' },
      { value: 'custom', label: 'Custom' },
    ],
  },
  render: (args) => ({
    components: { ChoiceChipGroup },
    setup: () => ({ args, value: ref<string | undefined>('read-only') }),
    template: '<ChoiceChipGroup v-bind="args" v-model="value" />',
  }),
} satisfies Meta<typeof ChoiceChipGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** Nothing chosen yet: the first pill is the tab stop, arrow keys choose. */
export const NothingChosen: Story = {
  render: (args) => ({
    components: { ChoiceChipGroup },
    setup: () => ({ args, value: ref<string | undefined>() }),
    template: '<ChoiceChipGroup v-bind="args" v-model="value" />',
  }),
}

export const WithDisabledOption: Story = {
  args: {
    options: [
      { value: 'read-only', label: 'Read-only' },
      { value: 'read-write', label: 'Read-write', disabled: true },
      { value: 'full', label: 'Full access' },
    ],
  },
}

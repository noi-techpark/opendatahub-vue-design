// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import ChoiceChip from './ChoiceChip.vue'

const meta = {
  title: 'Components/Forms/ChoiceChip',
  component: ChoiceChip,
  render: (args) => ({
    components: { ChoiceChip },
    setup: () => ({ args, selected: ref(false) }),
    template: '<ChoiceChip v-bind="args" v-model:selected="selected">CC0</ChoiceChip>',
  }),
} satisfies Meta<typeof ChoiceChip>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Group: Story = {
  render: () => ({
    components: { ChoiceChip },
    setup: () => ({ cc0: ref(true), ccby: ref(false), odbl: ref(false), other: ref(false) }),
    template: `
      <div class="flex gap-1.5">
        <ChoiceChip v-model:selected="cc0">CC0</ChoiceChip>
        <ChoiceChip v-model:selected="ccby">CC-BY</ChoiceChip>
        <ChoiceChip v-model:selected="odbl">ODbL</ChoiceChip>
        <ChoiceChip v-model:selected="other">Other</ChoiceChip>
        <ChoiceChip :selected="false" disabled>Disabled</ChoiceChip>
      </div>`,
  }),
}

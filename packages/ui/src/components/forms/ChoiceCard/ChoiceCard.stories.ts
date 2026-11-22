// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import ChoiceCard from './ChoiceCard.vue'

const meta = {
  title: 'Components/Forms/ChoiceCard',
  component: ChoiceCard,
  args: { name: 'demo', value: 'dataset', title: 'Dataset access', description: 'Get access to a dataset marked Upon Request.' },
  render: (args) => ({
    components: { ChoiceCard },
    setup: () => ({ args, selected: ref('dataset') }),
    template: '<div class="w-[395px]"><ChoiceCard v-bind="args" v-model="selected" /></div>',
  }),
} satisfies Meta<typeof ChoiceCard>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Group: Story = {
  render: () => ({
    components: { ChoiceCard },
    setup: () => ({ selected: ref('dataset') }),
    template: `
      <div class="grid w-[600px] gap-2.5 sm:grid-cols-2">
        <ChoiceCard v-model="selected" name="group" value="dataset" title="Dataset access" description="Get access to a dataset marked Upon Request." />
        <ChoiceCard v-model="selected" name="group" value="permissions" title="Additional permissions" description="Higher limits, write access or a Premium level." />
        <ChoiceCard v-model="selected" name="group" value="share" title="Share data" description="Publish your own data through Open Data Hub." />
        <ChoiceCard v-model="selected" name="group" value="support" title="Support" description="A problem or a question about the platform or the APIs." disabled />
      </div>`,
  }),
}

export const Compact: Story = {
  render: () => ({
    components: { ChoiceCard },
    setup: () => ({ selected: ref('business') }),
    template: `
      <div class="grid w-[372px] grid-cols-2 gap-2.5">
        <ChoiceCard v-model="selected" name="use" value="individual" title="Individual" compact />
        <ChoiceCard v-model="selected" name="use" value="business" title="Business" compact />
      </div>`,
  }),
}

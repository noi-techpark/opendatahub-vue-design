// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import FormField from '../FormField/FormField.vue'
import Textarea from './Textarea.vue'

const meta = {
  title: 'Components/Forms/Textarea',
  component: Textarea,
  args: { label: 'Message', rows: 3, hideLabel: false, mono: false, invalid: false },
  render: (args) => ({
    components: { Textarea },
    setup: () => ({ args, value: ref('') }),
    template: '<div class="w-96"><Textarea v-bind="args" v-model="value" placeholder="Write a reply…" /></div>',
  }),
} satisfies Meta<typeof Textarea>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const InFormField: Story = {
  render: () => ({
    components: { Textarea, FormField },
    setup: () => ({ value: ref('{"station": '), error: 'The JSON is incomplete.' }),
    template: `
      <div class="w-96">
        <FormField label="Filter" hint="A JSON object." :error="error">
          <template #default="field">
            <Textarea v-bind="field" v-model="value" mono />
          </template>
        </FormField>
      </div>`,
  }),
}

export const States: Story = {
  render: () => ({
    components: { Textarea },
    template: `
      <div class="flex w-96 flex-col gap-3">
        <Textarea model-value="" placeholder="Empty" aria-label="Empty" />
        <Textarea model-value="Filled" aria-label="Filled" />
        <Textarea model-value="Invalid" invalid aria-label="Invalid" />
        <Textarea model-value="Read only" readonly aria-label="Read only" />
        <Textarea model-value="Disabled" disabled aria-label="Disabled" />
      </div>`,
  }),
}

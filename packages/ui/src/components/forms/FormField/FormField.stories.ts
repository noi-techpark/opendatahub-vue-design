// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import ChoiceCard from '../ChoiceCard/ChoiceCard.vue'
import TextInput from '../TextInput/TextInput.vue'
import FormField from './FormField.vue'
import PasswordInput from '../PasswordInput/PasswordInput.vue'
import Select from '../Select/Select.vue'

const meta = {
  title: 'Components/Forms/FormField',
  component: FormField,
  args: { label: 'Email' },
  render: (args) => ({
    components: { FormField, TextInput },
    setup: () => ({ args, value: ref('anna.bauer@example.com') }),
    template: `
      <div class="w-[386px]">
        <FormField v-bind="args" v-slot="field">
          <TextInput v-bind="field" v-model="value" type="email" :invalid="!!args.error" />
        </FormField>
      </div>`,
  }),
} satisfies Meta<typeof FormField>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Optional: Story = { args: { label: 'First name', optional: true } }

export const WithHint: Story = { args: { hint: 'We use it to confirm your account.' } }

export const WithError: Story = { args: { error: 'Enter an email address like name@example.com.' } }

export const PasswordWithAction: Story = {
  render: () => ({
    components: { FormField, PasswordInput },
    setup: () => ({ value: ref('correct horse') }),
    template: `
      <div class="w-[386px]">
        <FormField label="Password" hint="At least 12 characters.">
          <template #default="field"><PasswordInput v-bind="field" v-model="value" autocomplete="new-password" /></template>
          <template #action><a href="#" class="text-body underline">Forgot password?</a></template>
        </FormField>
      </div>`,
  }),
}

export const WithSelect: Story = {
  render: () => ({
    components: { FormField, Select },
    setup: () => ({
      value: ref('research'),
      options: [
        { value: 'research', label: 'Research' },
        { value: 'commercial', label: 'Commercial' },
      ],
    }),
    template: `
      <div class="w-[386px]">
        <FormField label="Intended use" v-slot="field">
          <Select v-bind="field" v-model="value" label="Intended use" :options="options" size="lg" block />
        </FormField>
      </div>`,
  }),
}

export const RadioGroup: Story = {
  render: () => ({
    components: { FormField, ChoiceCard },
    setup: () => ({ value: ref('dataset') }),
    template: `
      <div class="w-[600px]">
        <FormField label="Request type" group>
          <div class="grid gap-2.5 sm:grid-cols-2">
            <ChoiceCard v-model="value" name="request-type" value="dataset" title="Dataset access" description="Get access to a dataset marked Upon Request." />
            <ChoiceCard v-model="value" name="request-type" value="support" title="Support" description="A problem or a question about the platform or the APIs." />
          </div>
        </FormField>
      </div>`,
  }),
}

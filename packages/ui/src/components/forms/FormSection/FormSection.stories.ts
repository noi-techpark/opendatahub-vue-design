// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import TextInput from '../TextInput/TextInput.vue'
import FormField from '../FormField/FormField.vue'
import FormSection from './FormSection.vue'

const meta = {
  title: 'Components/Forms/FormSection',
  component: FormSection,
  args: { title: 'About you', aside: 'Asked only on the first request · saved to your profile, editable in Profile' },
  render: (args) => ({
    components: { FormSection, FormField, TextInput },
    setup: () => ({ args }),
    template: `
      <div class="w-[800px] max-w-full">
        <FormSection v-bind="args">
          <FormField label="Organisation" v-slot="field">
            <TextInput v-bind="field" model-value="Example Mobility srl" />
          </FormField>
        </FormSection>
      </div>`,
  }),
} satisfies Meta<typeof FormSection>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const WithoutAside: Story = { args: { aside: undefined } }

// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import AppHeader from '../AppHeader/AppHeader.vue'
import LanguagePicker from './LanguagePicker.vue'

const options = [
  { value: 'en', label: 'English' },
  { value: 'it', label: 'Italiano' },
  { value: 'de', label: 'Deutsch' },
]

const meta = {
  title: 'Components/Navigation/LanguagePicker',
  component: LanguagePicker,
  args: { label: 'Language', options, block: false },
  render: (args) => ({
    components: { LanguagePicker },
    setup: () => ({ args, language: ref('it') }),
    template: '<LanguagePicker v-bind="args" v-model="language" />',
  }),
} satisfies Meta<typeof LanguagePicker>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const InTheHeader: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    components: { AppHeader, LanguagePicker },
    setup: () => ({ options, language: ref('en') }),
    template: `
      <AppHeader product-name="Open Data Hub / Console">
        <template #actions="{ placement }">
          <LanguagePicker
            v-model="language"
            label="Language"
            :options="options"
            :block="placement === 'menu'"
          />
        </template>
      </AppHeader>
    `,
  }),
}

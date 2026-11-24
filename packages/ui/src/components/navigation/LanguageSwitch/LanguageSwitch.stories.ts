// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import LanguageSwitch from './LanguageSwitch.vue'

const meta = {
  title: 'Components/Navigation/LanguageSwitch',
  component: LanguageSwitch,
  args: {
    label: 'Language',
    options: [
      { value: 'en', label: 'English' },
      { value: 'it', label: 'Italiano' },
      { value: 'de', label: 'Deutsch' },
    ],
  },
  render: (args) => ({
    components: { LanguageSwitch },
    setup: () => ({ args, language: ref('it') }),
    template: '<LanguageSwitch v-bind="args" v-model="language" />',
  }),
} satisfies Meta<typeof LanguageSwitch>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

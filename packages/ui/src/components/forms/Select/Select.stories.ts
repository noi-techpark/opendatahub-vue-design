// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import Select from './Select.vue'

const sortOptions = [
  { value: 'most-used', label: 'Most used' },
  { value: 'recent', label: 'Recently updated' },
  { value: 'name', label: 'Name' },
]

const meta = {
  title: 'Components/Forms/Select',
  component: Select,
  args: {
    label: 'Language',
    size: 'md',
    options: [
      { value: 'en', label: 'English' },
      { value: 'de', label: 'Deutsch' },
      { value: 'it', label: 'Italiano' },
    ],
  },
  argTypes: { size: { control: 'inline-radio', options: ['md', 'lg'] } },
  render: (args) => ({
    components: { Select },
    setup: () => ({ args, value: ref('en') }),
    template: '<div class="w-[252px]"><Select v-bind="args" v-model="value" block /></div>',
  }),
} satisfies Meta<typeof Select>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const WithPrefix: Story = {
  args: { label: 'Sort by', prefix: 'Sort:', size: 'lg', options: sortOptions },
  render: (args) => ({
    components: { Select },
    setup: () => ({ args, value: ref('most-used') }),
    template: '<Select v-bind="args" v-model="value" />',
  }),
}

export const States: Story = {
  render: () => ({
    components: { Select },
    setup: () => ({ options: sortOptions, value: ref('recent') }),
    template: `
      <div class="flex w-[252px] flex-col gap-3">
        <Select v-model="value" label="Default" :options="options" block />
        <Select v-model="value" label="Invalid" :options="options" invalid block />
        <Select v-model="value" label="Disabled" :options="options" disabled block />
      </div>`,
  }),
}

export const LongList: Story = {
  args: { label: 'Country', options: Array.from({ length: 14 }, (_, index) => ({ value: `c${index}`, label: `Country ${index + 1}` })) },
  render: (args) => ({
    components: { Select },
    setup: () => ({ args, value: ref('c3') }),
    template: '<div class="w-[252px]"><Select v-bind="args" v-model="value" block /></div>',
  }),
}

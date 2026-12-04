// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import FormField from '../FormField/FormField.vue'
import Select from './Select.vue'

const sortOptions = [
  { value: 'most-used', label: 'Most used' },
  { value: 'recent', label: 'Recently updated' },
  { value: 'name', label: 'Name' },
]

const providers = [
  { value: 'a22', label: 'Autostrada del Brennero', description: 'Provider' },
  { value: 'sta', label: 'Südtiroler Transportstrukturen', description: 'Provider' },
  { value: 'bz', label: 'Città di Bolzano', description: 'Municipality' },
  { value: 'me', label: 'Comune di Merano', description: 'Municipality' },
  { value: 'noi', label: 'NOI Techpark', description: 'Provider' },
  { value: 'ivt', label: 'IDM Südtirol', description: 'Provider' },
  { value: 'old', label: 'Retired provider', description: 'Provider', disabled: true },
]

const stations = Array.from({ length: 1000 }, (_, index) => ({ value: `station-${index + 1}`, label: `Charging station ${index + 1}` }))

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

/** Typing filters the list, ignoring case and accents ("citta" finds "Città"), and marks the match; Enter picks the highlighted row, Escape puts the chosen label back. The clear button empties the value. */
export const Searchable: Story = {
  args: { label: 'Provider', options: providers, searchable: true, clearable: true, emptyText: 'No provider matches' },
  render: (args) => ({
    components: { Select },
    setup: () => ({ args, value: ref('bz') }),
    template: '<div class="w-[320px]"><Select v-bind="args" v-model="value" block /></div>',
  }),
}

/** With `allowCustom` a name that matches no option is offered as the first row and kept on Enter or when the field loses focus, so suggestions are hints rather than the only choices. */
export const SearchableWithCustomValue: Story = {
  args: { label: 'Provider', options: providers, searchable: true, allowCustom: true, customLabel: 'Use “{text}”' },
  render: (args) => ({
    components: { Select },
    setup: () => ({ args, value: ref('Comune di Laives') }),
    template: '<div class="flex w-[320px] flex-col gap-2"><Select v-bind="args" v-model="value" block /><p class="text-body-sm text-ink-muted">Value: {{ value ?? \'(none)\' }}</p></div>',
  }),
}

/** A thousand options stay responsive: the list shows the first 100 matches and says how many more there are. */
export const SearchableLongList: Story = {
  args: { label: 'Station', options: stations, searchable: true, clearable: true },
  render: (args) => ({
    components: { Select },
    setup: () => ({ args, value: ref<string>() }),
    template: '<div class="w-[320px]"><Select v-bind="args" v-model="value" placeholder="Type a station number" block /></div>',
  }),
}

/** Inside a `FormField` the visible label, hint and error are wired to the text field. */
export const SearchableInFormField: Story = {
  render: () => ({
    components: { FormField, Select },
    setup: () => ({ options: providers, value: ref<string>() }),
    template: `
      <div class="w-[320px]">
        <FormField label="Provider" hint="Type a name; unregistered names are kept" :error="value ? undefined : 'Choose or type a provider'">
          <template #default="field">
            <Select v-bind="field" v-model="value" label="Provider" :options="options" searchable allow-custom block />
          </template>
        </FormField>
      </div>`,
  }),
}

/** On a phone the searchable select keeps the designed list, with rows sized for touch. */
export const SearchablePhone: Story = {
  args: { label: 'Provider', options: providers, searchable: true, size: 'lg' },
  globals: { viewport: { value: 'mobile', isRotated: false } },
  render: (args) => ({
    components: { Select },
    setup: () => ({ args, value: ref('a22') }),
    template: '<div class="w-full"><Select v-bind="args" v-model="value" block /></div>',
  }),
}

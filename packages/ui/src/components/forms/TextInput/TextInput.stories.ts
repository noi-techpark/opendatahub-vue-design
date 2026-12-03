// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Search } from '@lucide/vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import Button from '../../actions/Button/Button.vue'
import Select from '../Select/Select.vue'
import TextInput from './TextInput.vue'

const meta = {
  title: 'Components/Forms/TextInput',
  component: TextInput,
  args: { label: 'Dataset name', size: 'md', hideLabel: false },
  argTypes: { size: { control: 'inline-radio', options: ['md', 'lg'] } },
  render: (args) => ({
    components: { TextInput },
    setup: () => ({ args, value: ref('') }),
    template: '<div class="w-72"><TextInput v-bind="args" v-model="value" placeholder="Type here" /></div>',
  }),
} satisfies Meta<typeof TextInput>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const WithLeadingIcon: Story = {
  args: { label: 'Search datasets', size: 'lg', hideLabel: true },
  render: (args) => ({
    components: { TextInput, Search },
    setup: () => ({ args, value: ref('') }),
    template: `
      <div class="w-96">
        <TextInput v-bind="args" v-model="value" placeholder="Search datasets">
          <template #leading><Search /></template>
        </TextInput>
      </div>`,
  }),
}

export const WithTrailingControl: Story = {
  args: { label: 'Search datasets', size: 'lg', hideLabel: true },
  render: (args) => ({
    components: { TextInput, Search },
    setup: () => ({ args, value: ref('parking') }),
    template: `
      <div class="w-96">
        <TextInput v-bind="args" v-model="value">
          <template #leading><Search /></template>
          <template #trailing><button type="button" class="inline-flex size-9 items-center justify-center rounded-control hover:bg-surface-muted" aria-label="Clear" @click="value = ''">×</button></template>
        </TextInput>
      </div>`,
  }),
}

export const DateRange: Story = {
  render: () => ({
    components: { TextInput },
    setup: () => ({ from: ref(''), to: ref('') }),
    template: `
      <div class="flex w-[252px] items-center gap-2">
        <TextInput v-model="from" label="From" hide-label type="date" />
        <span aria-hidden="true">–</span>
        <TextInput v-model="to" label="To" hide-label type="date" />
      </div>`,
  }),
}

export const States: Story = {
  render: () => ({
    components: { TextInput },
    template: `
      <div class="flex w-[386px] flex-col gap-3">
        <TextInput size="lg" model-value="" placeholder="Empty" aria-label="Empty" />
        <TextInput size="lg" model-value="anna.bauer@example.com" aria-label="Filled" />
        <TextInput size="lg" model-value="not-an-email" invalid aria-label="Invalid" />
        <TextInput size="lg" model-value="Disabled" disabled aria-label="Disabled" />
        <TextInput size="lg" model-value="Read only" readonly aria-label="Read only" />
      </div>`,
  }),
}

export const BesideSelectAndButton: Story = {
  render: () => ({
    components: { TextInput, Select, Button },
    setup: () => ({
      value: ref(''),
      role: ref('consumer'),
      roles: [
        { value: 'consumer', label: 'Data consumer' },
        { value: 'provider', label: 'Data provider' },
      ],
    }),
    template: `
      <div class="flex items-center gap-3">
        <div class="w-56"><TextInput v-model="value" aria-label="Name" placeholder="Name" /></div>
        <Select v-model="role" label="Role" :options="roles" />
        <Button variant="secondary">Save</Button>
      </div>`,
  }),
}

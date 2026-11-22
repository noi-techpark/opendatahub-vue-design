// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import SegmentedControl from './SegmentedControl.vue'

const meta = {
  title: 'Components/Forms/SegmentedControl',
  component: SegmentedControl,
  args: {
    options: [
      { value: 'any', label: 'Any' },
      { value: 'realtime', label: 'Real-time' },
      { value: 'historical', label: 'Historical' },
    ],
    shape: 'square',
    size: 'md',
    block: true,
    allowDeselect: false,
  },
  argTypes: {
    shape: { control: 'inline-radio', options: ['square', 'pill'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
  render: (args) => ({
    components: { SegmentedControl },
    setup: () => ({ args, value: ref<string | undefined>('any') }),
    template: '<div class="w-[252px]"><SegmentedControl v-bind="args" v-model="value" aria-label="Data type" /></div>',
  }),
} satisfies Meta<typeof SegmentedControl>

export default meta
type Story = StoryObj<typeof meta>

export const Square: Story = {}

export const Pill: Story = {
  args: { shape: 'pill', block: false, allowDeselect: true, options: [{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }] },
  render: (args) => ({
    components: { SegmentedControl },
    setup: () => ({ args, value: ref<string | undefined>(undefined) }),
    template: `
      <div class="flex flex-col items-start gap-2">
        <SegmentedControl v-bind="args" v-model="value" aria-label="Real-time" />
        <p class="text-body-sm text-ink-muted">Selected: {{ value ?? 'any' }}. Click the selected item to clear it.</p>
      </div>`,
  }),
}

export const Compact: Story = {
  args: {
    size: 'sm',
    block: false,
    options: [{ value: 'categories', label: 'Categories' }, { value: 'flat', label: 'Flat' }],
  },
  render: Square.render,
}

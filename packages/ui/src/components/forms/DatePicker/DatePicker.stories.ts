// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import DatePicker from './DatePicker.vue'

const meta = {
  title: 'Components/Forms/DatePicker',
  component: DatePicker,
  parameters: { showcase: { viewports: [1280, 375], height: 500 } },
  args: { locale: 'en-GB' },
  render: (args) => ({
    components: { DatePicker },
    setup: () => ({ args, date: ref<Date | undefined>(args.modelValue) }),
    template: `
      <div class="flex flex-col gap-3">
        <DatePicker v-bind="args" v-model="date" />
        <p class="text-body-sm text-ink-muted">Applied: {{ date ? date.toISOString() : 'none' }}</p>
      </div>
    `,
  }),
} satisfies Meta<typeof DatePicker>

export default meta
type Story = StoryObj<typeof meta>

/** A day: picking it applies it and closes the picker. */
export const Default: Story = { args: { label: 'Service day', modelValue: new Date(2026, 11, 10) } }

export const Empty: Story = {}

/** With a time, typed as `HH:mm`, applied with Apply. */
export const WithTime: Story = { args: { withTime: true, label: 'Valid from', modelValue: new Date(2026, 11, 10, 14, 30) } }

export const Italian: Story = {
  args: {
    locale: 'it',
    label: 'Giorno',
    placeholder: 'Scegli un giorno',
    dialogLabel: 'Scegli un giorno',
    previousLabel: 'Mese precedente',
    nextLabel: 'Mese successivo',
    closeLabel: 'Chiudi',
    modelValue: new Date(2026, 11, 10),
  },
}

export const Disabled: Story = { args: { disabled: true, modelValue: new Date(2026, 11, 10) } }

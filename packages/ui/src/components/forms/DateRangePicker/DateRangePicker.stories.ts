// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import DateRangePicker from './DateRangePicker.vue'
import type { DateRangeValue } from './DateRangePicker.vue'

const meta = {
  title: 'Components/Forms/DateRangePicker',
  component: DateRangePicker,
  parameters: { showcase: { viewports: [1280, 375], height: 520 } },
  args: { max: '2026-05-14', min: '2025-01-01' },
  render: (args) => ({
    components: { DateRangePicker },
    setup() {
      const range = ref<DateRangeValue | undefined>(args.modelValue ?? { start: '2026-05-08', end: '2026-05-14' })
      return { args, range }
    },
    template: `
      <div class="flex flex-col gap-3">
        <DateRangePicker v-bind="args" v-model="range" />
        <p class="text-body-sm text-ink-muted">Applied range: {{ range ? range.start + ' to ' + range.end : 'none' }}</p>
      </div>
    `,
  }),
} satisfies Meta<typeof DateRangePicker>

export default meta
type Story = StoryObj<typeof meta>

/** The week preset is active; "Custom" opens a calendar with Cancel and Save. Nothing changes until Save. */
export const Default: Story = {}

/** A saved custom range replaces the "Custom" text with its dates and takes the selected style. */
export const CustomRange: Story = {
  args: { modelValue: { start: '2026-03-02', end: '2026-04-19' } },
}

/** No range chosen yet. */
export const Empty: Story = {
  args: { modelValue: undefined },
  render: (args) => ({
    components: { DateRangePicker },
    setup() {
      const range = ref<DateRangeValue | undefined>(undefined)
      return { args, range }
    },
    template: '<DateRangePicker v-bind="args" v-model="range" />',
  }),
}

/** Without presets only the calendar trigger remains. */
export const PickerOnly: Story = {
  args: { presets: [], modelValue: { start: '2026-05-01', end: '2026-05-14' } },
}

/** Presets and every string are props; the locale sets month names, weekday names and the date format. */
export const German: Story = {
  args: {
    locale: 'de-IT',
    label: 'Zeitraum',
    customLabel: 'Benutzerdefiniert',
    calendarLabel: 'Datum wählen',
    cancelLabel: 'Abbrechen',
    saveLabel: 'Speichern',
    previousLabel: 'Vorheriger Monat',
    nextLabel: 'Nächster Monat',
    presets: [
      { id: 'day', label: 'Tag', days: 1 },
      { id: 'week', label: 'Woche', days: 7 },
      { id: 'month', label: 'Monat', months: 1 },
      { id: 'six-months', label: '6 Monate', months: 6 },
    ],
    modelValue: { start: '2026-04-15', end: '2026-05-14' },
  },
}

export const Disabled: Story = {
  args: { disabled: true },
}

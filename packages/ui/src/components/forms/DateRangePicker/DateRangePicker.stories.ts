// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import DateRangePicker from './DateRangePicker.vue'
import type { DateRange, DateRangePreset } from './DateRangePicker.vue'

const HOUR = 3_600_000
const hoursBack = (hours: number) => (now: Date): DateRange => ({ from: new Date(now.getTime() - hours * HOUR), to: now })

const recentPresets: DateRangePreset[] = [
  { id: '24h', label: '24 h', range: hoursBack(24) },
  { id: '3d', label: '3 d', range: hoursBack(72) },
  { id: '5d', label: '5 d', range: hoursBack(120) },
]

const meta = {
  title: 'Components/Forms/DateRangePicker',
  component: DateRangePicker,
  parameters: { showcase: { viewports: [1280, 375], height: 560 } },
  args: { locale: 'en-GB' },
  render: (args) => ({
    components: { DateRangePicker },
    setup() {
      const range = ref<DateRange | undefined>(args.modelValue)
      const preset = ref<string | undefined>(args.preset)
      const text = (value: DateRange | undefined) => (value ? `${value.from.toISOString()} to ${value.to.toISOString()}` : 'none')
      return { args, range, preset, text }
    },
    template: `
      <div class="flex flex-col gap-3">
        <DateRangePicker v-bind="args" v-model="range" v-model:preset="preset" />
        <p class="text-body-sm text-ink-muted">Applied: {{ text(range) }}{{ preset ? ' (preset ' + preset + ')' : '' }}</p>
      </div>
    `,
  }),
} satisfies Meta<typeof DateRangePicker>

export default meta
type Story = StoryObj<typeof meta>

/** Days only: pick the first day, then the last; the second pick applies the range and closes the picker. */
export const Default: Story = {
  args: { modelValue: { from: new Date(2026, 11, 7), to: new Date(2026, 11, 11, 23, 59, 59, 999) } },
}

/** Nothing picked yet: the field shows its placeholder. */
export const Empty: Story = {}

/**
 * With times, presets and a span of at most 5 days, as the chart range of the databrowser: once a start
 * is picked, the days beyond 5 days from it are greyed out, and Apply stays disabled while the times
 * make the range longer than 120 hours.
 */
export const TimesPresetsAndMaxSpan: Story = {
  args: {
    withTime: true,
    presets: recentPresets,
    preset: '24h',
    modelValue: hoursBack(24)(new Date()),
    maxSpanDays: 5,
    max: new Date(),
    hint: 'One request covers at most 5 days.',
    tooLongLabel: 'One request covers at most 5 days.',
  },
}

/** Min and max limit the days that can be picked, and `isDateDisabled` takes out single days, here the weekends. */
export const LimitedDays: Story = {
  args: {
    min: new Date(2026, 10, 15),
    max: new Date(2026, 11, 20),
    isDateDisabled: (day: Date) => day.getDay() === 0 || day.getDay() === 6,
  },
}

/** Every string is a prop and the locale names the months and weekdays; the week starts on Monday in German and Italian. */
export const German: Story = {
  args: {
    locale: 'de',
    withTime: true,
    label: 'Zeitraum',
    placeholder: 'Zeitraum wählen',
    dialogLabel: 'Zeitraum wählen',
    presetsLabel: 'Schnellauswahl',
    startLabel: 'Beginn',
    endLabel: 'Ende',
    hourLabel: 'Stunde',
    minuteLabel: 'Minute',
    applyLabel: 'Übernehmen',
    cancelLabel: 'Abbrechen',
    closeLabel: 'Schließen',
    previousLabel: 'Vorheriger Monat',
    nextLabel: 'Nächster Monat',
    invalidLabel: 'Das Ende muss nach dem Beginn liegen.',
    tooLongLabel: 'Der Zeitraum ist zu lang.',
    presets: [
      { id: '24h', label: '24 Std.', range: hoursBack(24) },
      { id: '3d', label: '3 Tage', range: hoursBack(72) },
    ],
    modelValue: { from: new Date(2026, 11, 10, 14, 0), to: new Date(2026, 11, 12, 14, 0) },
  },
}

export const Italian: Story = {
  args: {
    locale: 'it',
    label: 'Periodo',
    placeholder: 'Scegli le date',
    dialogLabel: 'Scegli le date',
    previousLabel: 'Mese precedente',
    nextLabel: 'Mese successivo',
    closeLabel: 'Chiudi',
    modelValue: { from: new Date(2026, 11, 10), to: new Date(2026, 11, 12, 23, 59, 59, 999) },
  },
}

export const Disabled: Story = {
  args: { disabled: true, modelValue: { from: new Date(2026, 11, 7), to: new Date(2026, 11, 11, 23, 59, 59, 999) } },
}

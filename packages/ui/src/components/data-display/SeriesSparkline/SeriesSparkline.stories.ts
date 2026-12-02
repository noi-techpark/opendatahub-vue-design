// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import SeriesSparkline from './SeriesSparkline.vue'

const MIN = 60_000
const start = Date.UTC(2026, 10, 24, 6)
const range = { from: start, to: start + 24 * 60 * MIN }

const sampled = (everyMinutes: number, value: (minute: number) => number | undefined) =>
  Array.from({ length: (24 * 60) / everyMinutes + 1 }, (_, i) => ({ t: start + i * everyMinutes * MIN, value: value(i * everyMinutes) })).filter(
    (p): p is { t: number; value: number } => p.value !== undefined,
  )

const day = (minute: number) => Math.sin(((minute - 8 * 60) / (24 * 60)) * 2 * Math.PI)

const meta = {
  title: 'Components/Data display/SeriesSparkline',
  component: SeriesSparkline,
  args: {
    range,
    period: 900,
    label: 'Occupied spaces, Parking Via Industriale',
    unit: 'spaces',
    locale: 'en',
    points: sampled(15, (m) => Math.round(120 + 90 * day(m) + (m % 7))),
  },
  decorators: [() => ({ template: '<div class="max-w-xs rounded-inner border border-line p-2"><story /></div>' })],
} satisfies Meta<typeof SeriesSparkline>

export default meta
type Story = StoryObj<typeof meta>

/** The line fills its box: time across, the values between their own lowest and highest. A screen reader reads the label with the lowest, the highest and the latest value. */
export const Default: Story = {}

/** The line takes the colour of the series' style, so a row's sparkline matches its swatch in a chart. */
export const Styled: Story = { args: { styleIndex: 1 } }

const outage = sampled(15, (m) => (m > 6 * 60 && m < 12 * 60 ? undefined : Math.round(120 + 90 * day(m))))

// A parking sensor that reports only when its count changes, so its pauses are unchanged values
const onChange = [0, 50, 65, 140, 160, 400, 420, 700, 760, 1000, 1100, 1380, 1440].map((m, i) => ({
  t: start + m * MIN,
  value: [18, 22, 21, 30, 34, 41, 39, 45, 38, 27, 24, 19, 20][i]!,
}))

/** With the default `gaps: 'break'`, a gap longer than twice the period leaves the line open: a pause is missing data. */
export const GapsBreak: Story = { args: { points: outage } }

/**
 * `gaps: 'hold'` keeps each value until the next one, a step line without holes, for a series that reports on change.
 * Unlike `SeriesChart`, the sparkline does not dot the values: at its size the dots would hide the line.
 */
export const GapsHold: Story = { args: { points: onChange, gaps: 'hold' } }

/** `gaps: 'connect'` joins every two values with a straight segment, however far apart. */
export const GapsConnect: Story = { args: { points: onChange, gaps: 'connect' } }

/** The same sensor with `gaps: 'break'`: its pauses read as holes. */
export const GapsBreakOnChange: Story = { args: { points: onChange } }

/** A series that does not change is drawn through the middle. */
export const Flat: Story = { args: { points: sampled(60, () => 42) } }

/** Until the values are there a pulsing bar holds the place. */
export const Pending: Story = { args: { points: undefined } }

/** A dash, read as "No values", when the range holds none. */
export const Empty: Story = { args: { points: [] } }

/** A dash with a tooltip when the values could not be loaded. */
export const Failed: Story = { args: { points: undefined, failed: true } }

export const Translated: Story = {
  args: {
    label: 'Posti occupati, Parcheggio Via Industriale',
    unit: 'posti',
    locale: 'it',
    labels: { description: '{label}: da {min} a {max}, ultimo {latest}', empty: 'Nessun valore', failed: 'Impossibile caricare i valori' },
  },
}

/** A table row's cell: the sparkline takes the width of its column. */
export const InARow: Story = {
  render: (args) => ({
    components: { SeriesSparkline },
    setup: () => ({ args }),
    template: `
      <table class="w-full text-body-sm">
        <tbody>
          <tr v-for="n in 3" :key="n" class="border-b border-line">
            <td class="py-2 pr-3">Station {{ n }}</td>
            <td class="w-40 py-2"><SeriesSparkline v-bind="args" :style-index="n - 1" /></td>
          </tr>
        </tbody>
      </table>`,
  }),
}

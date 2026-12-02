// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { defineComponent, ref } from 'vue'
import SeriesChart from './SeriesChart.vue'
import { provideChartCursor } from './composables/useChartCursor'
import type { NumberSeries, StringSeries } from './model/types'

const MIN = 60_000
const start = Date.UTC(2026, 10, 24, 6)
const range = { from: start, to: start + 24 * 60 * MIN }

function sampled(everyMinutes: number, value: (minute: number) => number | undefined) {
  const count = Math.floor((24 * 60) / everyMinutes) + 1
  return Array.from({ length: count }, (_, i) => ({ t: start + i * everyMinutes * MIN, value: value(i * everyMinutes) })).filter(
    (p): p is { t: number; value: number } => p.value !== undefined,
  )
}

const day = (minute: number) => Math.sin(((minute - 8 * 60) / (24 * 60)) * 2 * Math.PI)

const occupied: NumberSeries = {
  key: 'occupied',
  kind: 'number',
  label: 'Occupied spaces',
  detail: 'Parking Via Industriale',
  unit: 'spaces',
  period: 300,
  points: sampled(5, (m) => Math.round(120 + 90 * day(m) + (m % 7))),
}

const occupiedOther: NumberSeries = {
  key: 'occupied-garage',
  kind: 'number',
  label: 'Occupied spaces',
  detail: 'Garage Centro',
  unit: 'spaces',
  period: 300,
  points: sampled(5, (m) => Math.round(70 + 40 * Math.cos(m / 200) + (m % 5))),
}

const temperature: NumberSeries = {
  key: 'temperature',
  kind: 'number',
  label: 'Air temperature',
  detail: 'Bolzano',
  unit: '°C',
  period: 600,
  points: sampled(10, (m) => Math.round((8 + 7 * day(m)) * 10) / 10),
}

const humidity: NumberSeries = {
  key: 'humidity',
  kind: 'number',
  label: 'Relative humidity',
  detail: 'Bolzano',
  unit: '%',
  period: 600,
  points: sampled(10, (m) => Math.round(62 - 20 * day(m))),
}

const level: StringSeries = {
  key: 'level',
  kind: 'string',
  label: 'Occupancy level',
  detail: 'Parking Via Industriale',
  period: 1800,
  points: Array.from({ length: 49 }, (_, i) => ({
    t: start + i * 30 * MIN,
    value: i < 10 ? 'LOW' : i < 22 ? 'MEDIUM' : i < 34 ? 'HIGH' : 'MEDIUM',
  })),
}

const outage: NumberSeries = {
  ...occupied,
  key: 'occupied-outage',
  points: sampled(5, (m) => (m > 6 * 60 && m < 9 * 60 ? undefined : Math.round(120 + 90 * day(m)))),
}

const forecast: NumberSeries = {
  ...occupied,
  key: 'occupied-forecast',
  detail: undefined,
  forecast: true,
  points: sampled(15, (m) => (m >= 12 * 60 ? Math.round(110 + 80 * day(m + 90)) : undefined)),
}

const pointsOnTheMinute: NumberSeries = {
  ...occupied,
  key: 'occupied-minutely',
  period: 60,
  points: sampled(1, (m) => Math.round(120 + 90 * day(m) + 10 * Math.sin(m / 3))),
}

const meta = {
  title: 'Components/Data display/SeriesChart',
  component: SeriesChart,
  args: { series: [occupied], range, locale: 'en-GB' },
  parameters: { showcase: { viewports: [1280, 375] } },
} satisfies Meta<typeof SeriesChart>

export default meta
type Story = StoryObj<typeof meta>

/** One line against its unit's axis. Point at the plot, tap it, or focus it and press the arrow keys, Home and End: the cursor reads the value of each series at that moment. */
export const Default: Story = {}

/** Two series of one unit share an axis. Each takes the next colour of the chart palette and its own marker, so they stay apart without colour. A legend entry wraps when it is long and never runs under the title. */
export const SameUnit: Story = { args: { series: [occupied, occupiedOther] } }

/** A second unit gets the axis on the right; its ticks sit on the gridlines of the left axis. A chart draws at most two units; the series of a third is named under the plot instead of being drawn. */
export const TwoUnits: Story = { args: { series: [temperature, humidity] } }

/** A series of text states is not a line but a lane of coloured spans below the plot, one tint per state. A span wide enough names its state; every span has the dates in its title. */
export const StateLanes: Story = { args: { series: [occupied, level] } }

/** A series with only text states needs no value axis. */
export const OnlyStates: Story = { args: { series: [level] } }

/** With `now` inside the range the chart marks the present and shades what follows; a series marked `forecast` says so in the legend. */
export const Forecast: Story = { args: { series: [occupied, forecast], now: start + 12 * 60 * MIN } }

/** A pause in the data longer than twice the series' `period` (or three times its median step) leaves the line open instead of joining the two sides. */
export const Gaps: Story = { args: { series: [outage] } }

/** A minute-by-minute day has more values than the plot has pixels; the line is drawn decimated, keeping the lowest and highest value of every stretch so peaks survive, and the count under the plot says so. */
export const LongSeries: Story = { args: { series: [pointsOnTheMinute] } }

/** `valueRow` keeps the line of values under the legend on a desktop, where the tooltip also reads them. It is always there on a narrow screen. */
export const ValueRow: Story = { args: { series: [occupied, temperature, level], valueRow: true } }

/** No series have a value in the range, and the chart is not loading. */
export const NoValues: Story = { args: { series: [{ ...occupied, points: [] }] } }

/** The chart has no series at all. */
export const NoSeries: Story = { args: { series: [] } }

/** While the first values load the legend is already there; the status line is the `loading` slot. */
export const Loading: Story = { args: { series: [{ ...occupied, points: [] }], loading: true } }

/** A reload over values that are already drawn dims them and marks the chart busy, so the page does not jump. */
export const Refreshing: Story = { args: { series: [occupied], loading: true } }

/** `error` takes the place of the chart; the `error` slot replaces the default alert. */
export const Failed: Story = { args: { series: [occupied], error: 'The range is too long: ask for at most five days.' } }

/** Every message is a `labels` entry, here in Italian, and `locale` sets numbers, dates and tick labels. `formatDateTime` would fix the one form a page writes dates in. */
export const Translated: Story = {
  args: {
    series: [occupied, level],
    locale: 'it',
    labels: {
      hint: 'Passa o tocca il grafico per leggere i valori in un istante.',
      cursorLabel: 'Cursore del tempo',
      loading: 'Caricamento dei valori …',
      noSeries: 'Nessuna serie in questo grafico.',
      noValues: 'Nessun valore in questo intervallo.',
      valueOne: '{count} valore',
      valueOther: '{count} valori',
      valueDecimatedOne: '{count} valore, disegnato ridotto',
      valueDecimatedOther: '{count} valori, disegnati ridotti',
      tableCaption: 'Valori da {from} a {to}',
      tableSeries: 'Serie',
      tableCount: 'Valori',
      tableRange: 'Intervallo',
      tableLatest: 'Ultimo',
      tableBetween: 'da {min} a {max}',
      tableLatestAt: '{value} alle {time}',
      unitless: 'valore',
      legendUnit: '{name}, in {unit}',
      bandSpan: '{value}, da {from} a {to}',
    },
  },
}

/** Each message of the chart can be replaced by a slot, for markup a string cannot carry. */
export const CustomMessages: Story = {
  args: { series: [], error: undefined },
  render: (args) => ({
    components: { SeriesChart },
    setup: () => ({ args, range, occupied }),
    template: `
      <div class="flex flex-col gap-6">
        <SeriesChart v-bind="args" :series="[{ ...occupied, points: [] }]" :loading="true">
          <template #loading><p role="status" class="py-8 text-center text-ink-muted">Asking the parking sensors …</p></template>
        </SeriesChart>
        <SeriesChart v-bind="args" :series="[occupied]" error="The sensors did not answer.">
          <template #error="{ message }"><p role="alert" class="rounded-inner border border-danger px-3 py-2 text-danger">{{ message }} Try again in a minute.</p></template>
        </SeriesChart>
      </div>`,
  }),
}

const CursorScope = defineComponent({
  setup(_, { slots }) {
    provideChartCursor(ref<number>())
    return () => slots.default?.()
  },
})

/** Charts under one `provideChartCursor` share the cursor, so stacked charts of one range read the same moment. Without a provider each chart keeps its own. */
export const SharedCursor: Story = {
  render: (args) => ({
    components: { SeriesChart, CursorScope },
    setup: () => ({ args, occupied, temperature, level }),
    template: `
      <CursorScope>
        <div class="flex flex-col gap-4">
          <SeriesChart v-bind="args" :series="[occupied]" />
          <SeriesChart v-bind="args" :series="[temperature]" />
          <SeriesChart v-bind="args" :series="[level]" />
        </div>
      </CursorScope>`,
  }),
}

const stations: NumberSeries[] = Array.from({ length: 60 }, (_, i) => ({
  ...temperature,
  key: `temperature-${i}`,
  detail: `Station ${i + 1}`,
  styleIndex: i,
  points: sampled(10, (m) => Math.round((8 + (i % 12) + 6 * day(m + i * 20)) * 10) / 10),
}))

/** Sixty series of one unit: the legend scrolls and finds a series by name, an entry hides or singles out its line, and the tooltip reads the eight nearest the pointer. */
export const ManySeries: Story = { args: { series: stations } }

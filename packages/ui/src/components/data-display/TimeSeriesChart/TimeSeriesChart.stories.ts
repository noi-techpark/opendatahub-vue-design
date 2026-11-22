// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import TimeSeriesChart from './TimeSeriesChart.vue'
import type { TimeSeries } from './TimeSeriesChart.vue'

const HOUR = 3_600_000
const start = Date.UTC(2026, 4, 9)

function hourly(count: number, value: (hour: number) => number | null): TimeSeries['points'] {
  return Array.from({ length: count }, (_, hour) => ({ x: new Date(start + hour * HOUR), y: value(hour) }))
}

const bikes: TimeSeries = {
  id: 'bikes',
  label: 'Bicycles per hour',
  unit: 'vehicles',
  points: hourly(120, (h) => {
    const hour = h % 24
    const daytime = hour > 5 && hour < 22
    return Math.round((daytime ? 80 * Math.sin(((hour - 6) / 16) * Math.PI) ** 2 : 4) + (h % 7))
  }),
}

const temperature: TimeSeries = {
  id: 'temperature',
  label: 'Air temperature',
  unit: '°C',
  points: hourly(120, (h) => Math.round((14 + 8 * Math.sin(((h % 24) - 9) / 3.8) + h / 40) * 10) / 10),
}

const humidity: TimeSeries = {
  id: 'humidity',
  label: 'Relative humidity',
  unit: '%',
  points: hourly(120, (h) => Math.round(62 - 20 * Math.sin(((h % 24) - 9) / 3.8) + (h % 5))),
}

const occupancy: TimeSeries = {
  id: 'occupancy',
  label: 'Occupied spaces',
  unit: 'spaces',
  points: hourly(120, (h) => Math.round(220 + 140 * Math.sin(((h % 24) - 8) / 3.8) + (h % 11))),
}

const gappy: TimeSeries = {
  ...temperature,
  id: 'temperature-gappy',
  points: hourly(120, (h) => (h >= 40 && h < 58 ? null : Math.round((14 + 8 * Math.sin(((h % 24) - 9) / 3.8)) * 10) / 10)),
}

const daily: TimeSeries = {
  id: 'daily',
  label: 'Charging sessions',
  unit: 'sessions',
  points: Array.from({ length: 180 }, (_, day) => ({
    x: new Date(Date.UTC(2025, 11, 1) + day * 24 * HOUR),
    y: Math.round(300 + day * 1.8 + 60 * Math.sin(day / 6) + (day % 7 > 4 ? -80 : 0)),
  })),
}

const meta = {
  title: 'Components/Data display/TimeSeriesChart',
  component: TimeSeriesChart,
  args: { series: [bikes], label: 'Bicycles counted per hour, Via Buozzi' },
  parameters: { showcase: { viewports: [1280, 375] } },
} satisfies Meta<typeof TimeSeriesChart>

export default meta
type Story = StoryObj<typeof meta>

/** One series in the first palette slot (ink); the title of the card names it, so the legend has a single entry. */
export const Default: Story = {}

/** Series take the palette in order: ink, accent green, blue. Click a legend entry to hide a series. */
export const MultipleSeries: Story = {
  args: { series: [bikes, occupancy, { ...humidity, id: 'humidity-b', label: 'Relative humidity (%)' }], axisPosition: 'all-left', label: 'Three series on one axis' },
}

/** Two measures with different units: each gets its own axis, coloured like its line. Use it sparingly; two charts read more easily. */
export const DualAxes: Story = {
  args: { series: [temperature, humidity], label: 'Temperature and humidity' },
}

/** `axis` pins a series to a side when the alternating default is not what the data needs. */
export const PinnedAxes: Story = {
  args: { series: [{ ...bikes, axis: 'right' }, { ...occupancy, axis: 'right' }, { ...temperature, axis: 'left' }], label: 'Bicycles, occupancy and temperature' },
}

/** `all-right` puts every series on one axis on the right. */
export const SharedAxisRight: Story = {
  args: { series: [bikes, occupancy], axisPosition: 'all-right', label: 'Bicycles and occupancy on a shared right axis' },
}

/** Drag across the chart to zoom into a range, Shift + drag to pan, Ctrl + scroll or a pinch to zoom. Reset zoom appears once the window actually changed. */
export const Zoomable: Story = {
  args: { series: [temperature], zoomable: true, label: 'Air temperature, zoomable' },
}

/** Months on the axis when the span is long; a `null` value leaves a gap rather than a straight line. */
export const LongRange: Story = {
  args: { series: [daily], label: 'Charging sessions per day', zoomable: true },
}

export const WithGap: Story = {
  args: { series: [gappy], label: 'Air temperature with a sensor outage' },
}

/** The table is the screen-reader equivalent of the canvas; `v-model:view` lets the page start on it. */
export const AsTable: Story = {
  args: { series: [temperature, humidity], view: 'table', label: 'Temperature and humidity as a table' },
}

export const Loading: Story = {
  args: { loading: true },
}

export const Empty: Story = {
  args: { series: [{ ...bikes, points: [] }], label: 'Bicycles counted per hour' },
}

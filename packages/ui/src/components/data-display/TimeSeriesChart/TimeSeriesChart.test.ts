// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nearestPerSeries } from './chart'
import TimeSeriesChart from './TimeSeriesChart.vue'
import type { TimeSeries } from './TimeSeriesChart.vue'

const h = vi.hoisted(() => {
  const instances: Array<{
    config: any
    data: any
    options: any
    update: ReturnType<typeof vi.fn>
    destroy: ReturnType<typeof vi.fn>
    resetZoom: ReturnType<typeof vi.fn>
  }> = []
  const register = vi.fn()
  return { instances, register }
})

vi.mock('chart.js', () => {
  class Chart {
    static register = h.register
    width = 600
    scales = { x: { min: 1000, max: 2000 } }
    data: any
    options: any
    update = vi.fn()
    destroy = vi.fn()
    resetZoom = vi.fn()
    constructor(
      public canvas: HTMLCanvasElement,
      public config: any,
    ) {
      this.data = config.data
      this.options = config.options
      h.instances.push(this as never)
    }
  }
  return { Chart, Interaction: { modes: {} as Record<string, unknown> }, LinearScale: { id: 'linear' }, LineController: { id: 'line' }, LineElement: { id: 'lineEl' }, PointElement: { id: 'point' }, Tooltip: { id: 'tooltip' } }
})
vi.mock('chartjs-plugin-zoom', () => ({ default: { id: 'zoom' } }))

const HOUR = 3_600_000
const t0 = Date.UTC(2026, 4, 9, 12)

const temperature: TimeSeries = {
  id: 'temp',
  label: 'Temperature',
  unit: '°C',
  points: [
    { x: new Date(t0 + 2 * HOUR), y: 18 },
    { x: new Date(t0), y: 12 },
    { x: new Date(t0 + HOUR), y: null },
  ],
}
const humidity: TimeSeries = {
  id: 'hum',
  label: 'Humidity',
  unit: '%',
  points: [
    { x: t0, y: 60 },
    { x: new Date(t0 + 2 * HOUR).toISOString(), y: 55 },
  ],
}
const pressure: TimeSeries = { id: 'pres', label: 'Pressure', unit: 'hPa', points: [{ x: t0, y: 1010 }] }

function mockMedia(matching: string[] = ['(min-width: 768px)']) {
  vi.stubGlobal(
    'matchMedia',
    (query: string): MediaQueryList =>
      ({ matches: matching.includes(query), media: query, addEventListener: () => {}, removeEventListener: () => {} }) as unknown as MediaQueryList,
  )
}

const last = () => h.instances[h.instances.length - 1]!
const datasets = () => last().config.data.datasets as Array<Record<string, any>>

beforeEach(() => {
  h.instances.length = 0
  h.register.mockClear()
  mockMedia()
})
afterEach(() => vi.unstubAllGlobals())

describe('TimeSeriesChart', () => {
  it('maps series to datasets: sorted samples, timestamps, gaps kept as null', async () => {
    mount(TimeSeriesChart, { props: { series: [temperature, humidity], label: 'Weather' } })
    await flushPromises()
    const [first, second] = datasets()
    expect(first!.label).toBe('Temperature')
    expect(first!.data).toEqual([
      { x: t0, y: 12 },
      { x: t0 + HOUR, y: null },
      { x: t0 + 2 * HOUR, y: 18 },
    ])
    expect(second!.data.map((p: { x: number }) => p.x)).toEqual([t0, t0 + 2 * HOUR])
    expect(first!.spanGaps).toBe(false)
    expect(last().config.options.parsing).toBe(false)
  })

  it('puts series on alternating axes by default and honours axis and axisPosition', async () => {
    mount(TimeSeriesChart, { props: { series: [temperature, humidity, pressure], label: 'a' } })
    await flushPromises()
    expect(datasets().map((d) => d.yAxisID)).toEqual(['y', 'y1', 'y'])

    mount(TimeSeriesChart, { props: { series: [{ ...temperature, axis: 'right' }, { ...humidity, axis: 'left' }], label: 'b' } })
    await flushPromises()
    expect(datasets().map((d) => d.yAxisID)).toEqual(['y1', 'y'])

    mount(TimeSeriesChart, { props: { series: [temperature, humidity], axisPosition: 'all-left', label: 'c' } })
    await flushPromises()
    expect(datasets().map((d) => d.yAxisID)).toEqual(['y', 'y'])
    expect(last().config.options.scales.y1.display).toBe(false)

    mount(TimeSeriesChart, { props: { series: [temperature, humidity], axisPosition: 'all-right', label: 'd' } })
    await flushPromises()
    expect(datasets().map((d) => d.yAxisID)).toEqual(['y1', 'y1'])
    expect(last().config.options.scales.y1.position).toBe('right')
    expect(last().config.options.scales.y.display).toBe(false)
  })

  it('titles a single-series axis with its label and unit and a shared axis with the units', async () => {
    mount(TimeSeriesChart, { props: { series: [temperature, humidity], label: 'a' } })
    await flushPromises()
    const { y, y1 } = last().config.options.scales
    expect(y.title.text).toBe('Temperature (°C)')
    expect(y1.title.text).toBe('Humidity (%)')

    mount(TimeSeriesChart, { props: { series: [temperature, humidity], axisPosition: 'all-left', label: 'b' } })
    await flushPromises()
    expect(last().config.options.scales.y.title.text).toBe('°C / %')
  })

  it('uses a custom colour for a series and leaves the legend swatch in step', async () => {
    const wrapper = mount(TimeSeriesChart, { props: { series: [{ ...temperature, colour: 'rgb(1, 2, 3)' }], label: 'a' } })
    await flushPromises()
    expect(wrapper.find('ul button span').attributes('style')).toBeTruthy()
  })

  it('registers chart.js pieces once, without the zoom plugin unless zoomable', async () => {
    mount(TimeSeriesChart, { props: { series: [temperature], label: 'a' } })
    await flushPromises()
    const calls = h.register.mock.calls.length
    mount(TimeSeriesChart, { props: { series: [temperature], label: 'b' } })
    await flushPromises()
    expect(h.register.mock.calls.length).toBe(calls)
    expect(h.register.mock.calls.flat().some((item: { id?: string }) => item.id === 'zoom')).toBe(false)
    expect(last().config.options.plugins.zoom).toBeUndefined()
    expect(last().config.plugins.map((p: { id: string }) => p.id)).toEqual(['crosshair'])
  })

  it('draws the tooltip itself, as HTML', async () => {
    mount(TimeSeriesChart, { props: { series: [temperature], label: 'a' } })
    await flushPromises()
    expect(last().config.options.plugins.tooltip.enabled).toBe(false)
    expect(typeof last().config.options.plugins.tooltip.external).toBe('function')
    expect(last().config.options.plugins.legend.display).toBe(false)
  })

  it('shows the tooltip content from the chart.js model', async () => {
    const wrapper = mount(TimeSeriesChart, { props: { series: [temperature], label: 'a' } })
    await flushPromises()
    last().config.options.plugins.tooltip.external({
      chart: last(),
      tooltip: { opacity: 1, caretX: 100, caretY: 40, dataPoints: [{ datasetIndex: 0, raw: { x: t0, y: 12 }, dataset: { label: 'Temperature' } }] },
    })
    await wrapper.vm.$nextTick()
    const text = wrapper.find('[aria-hidden="true"].pointer-events-none').text()
    expect(text).toContain('Temperature')
    expect(text).toContain('12 °C')
  })

  it('disables animation when the user prefers reduced motion', async () => {
    mockMedia(['(min-width: 768px)', '(prefers-reduced-motion: reduce)'])
    mount(TimeSeriesChart, { props: { series: [temperature], label: 'a' } })
    await flushPromises()
    expect(last().config.options.animation).toBe(false)
  })

  it('uses fewer ticks and no axis titles on a narrow viewport', async () => {
    mockMedia([])
    mount(TimeSeriesChart, { props: { series: [temperature, humidity], label: 'a' } })
    await flushPromises()
    expect(last().config.options.scales.y.title.display).toBe(false)
    expect(last().config.options.scales.y.ticks.maxTicksLimit).toBe(5)
  })

  it('hides a series from the chart when its legend entry is toggled', async () => {
    const wrapper = mount(TimeSeriesChart, { props: { series: [temperature, humidity], label: 'a' } })
    await flushPromises()
    const buttons = wrapper.findAll('ul button')
    expect(buttons.map((b) => b.attributes('aria-pressed'))).toEqual(['true', 'true'])
    await buttons[0]!.trigger('click')
    await flushPromises()
    expect(buttons[0]!.attributes('aria-pressed')).toBe('false')
    expect(last().data.datasets[0].hidden).toBe(true)
    expect(last().update).toHaveBeenCalled()
  })

  it('offers the data as a table with one row per timestamp', async () => {
    const wrapper = mount(TimeSeriesChart, { props: { series: [temperature, humidity], label: 'Weather', locale: 'en' } })
    await flushPromises()
    expect(wrapper.find('table').exists()).toBe(false)
    const toggle = wrapper.findAll('button').find((b) => b.text() === 'Show as table')!
    await toggle.trigger('click')
    expect(wrapper.find('table').exists()).toBe(true)
    expect(wrapper.find('caption').text()).toBe('Weather')
    const headers = wrapper.findAll('th').map((th) => th.text())
    expect(headers).toEqual(['Date', 'Temperature (°C)', 'Humidity (%)'])
    const rows = wrapper.findAll('tbody tr')
    expect(rows).toHaveLength(3)
    expect(rows[0]!.findAll('td').map((td) => td.text())[1]).toBe('12 °C')
    expect(rows[1]!.findAll('td').map((td) => td.text())).toContain('–')
    expect(wrapper.emitted('update:view')?.[0]).toEqual(['table'])
    expect(wrapper.find('canvas').element.parentElement!.style.display).toBe('none')
  })

  it('starts on the table when the view model says so, and switches back', async () => {
    const wrapper = mount(TimeSeriesChart, { props: { series: [temperature], label: 'a', view: 'table' } })
    await flushPromises()
    expect(wrapper.find('table').exists()).toBe(true)
    const back = wrapper.findAll('button').find((b) => b.text() === 'Show as chart')!
    expect(back.attributes('aria-pressed')).toBe('true')
  })

  it('describes the chart to screen readers, with the canvas as a labelled image', async () => {
    const wrapper = mount(TimeSeriesChart, { props: { series: [temperature], label: 'Weather' } })
    await flushPromises()
    const summary = wrapper.find('p.sr-only')
    expect(summary.text()).toContain('Temperature: 2 values')
    expect(summary.text()).toContain('highest 18 °C')
    const canvas = wrapper.find('canvas')
    expect(canvas.attributes('role')).toBe('img')
    expect(canvas.attributes('aria-label')).toBe('Weather')
    expect(canvas.attributes('aria-describedby')).toBe(summary.attributes('id'))
  })

  it('takes the summary from the prop when given', async () => {
    const wrapper = mount(TimeSeriesChart, { props: { series: [temperature], label: 'Weather', summary: 'Es wird wärmer.' } })
    expect(wrapper.find('p.sr-only').text()).toBe('Es wird wärmer.')
  })

  it('shows the empty message when no series has a value, and the slot replaces it', async () => {
    const wrapper = mount(TimeSeriesChart, { props: { series: [{ ...temperature, points: [] }], label: 'a', emptyLabel: 'Nothing here' } })
    expect(wrapper.text()).toContain('Nothing here')
    const custom = mount(TimeSeriesChart, { props: { series: [], label: 'a' }, slots: { empty: 'Pick another range' } })
    expect(custom.text()).toContain('Pick another range')
  })

  it('shows a busy status while loading', async () => {
    const wrapper = mount(TimeSeriesChart, { props: { series: [temperature], label: 'a', loading: true, loadingLabel: 'Fetching' } })
    expect(wrapper.find('[role="status"]').text()).toBe('Fetching')
    expect(wrapper.find('[aria-busy="true"]').exists()).toBe(true)
  })

  it('registers the zoom plugin on demand and emits zoom and reset-zoom', async () => {
    const wrapper = mount(TimeSeriesChart, { props: { series: [temperature], label: 'a', zoomable: true } })
    await flushPromises()
    expect(h.register.mock.calls.flat().some((item: { id?: string }) => item.id === 'zoom')).toBe(true)
    const zoom = last().config.options.plugins.zoom
    expect(zoom.zoom.mode).toBe('x')
    expect(zoom.limits.x).toEqual({ min: 'original', max: 'original' })
    expect(wrapper.findAll('button').some((b) => b.text() === 'Reset zoom')).toBe(false)

    zoom.zoom.onZoomComplete({ chart: last() })
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('zoom')?.[0]).toEqual([{ start: 1000, end: 2000 }])

    const reset = wrapper.findAll('button').find((b) => b.text() === 'Reset zoom')!
    await reset.trigger('click')
    expect(last().resetZoom).toHaveBeenCalled()
    expect(wrapper.emitted('reset-zoom')).toHaveLength(1)
    expect(wrapper.findAll('button').some((b) => b.text() === 'Reset zoom')).toBe(false)
  })

  it('zooms on a plain range drag, pans only with Shift and keeps the wheel behind Ctrl', async () => {
    const wrapper = mount(TimeSeriesChart, { props: { series: [temperature], label: 'a', zoomable: true } })
    await flushPromises()
    const zoom = last().config.options.plugins.zoom
    expect(zoom.zoom.drag.enabled).toBe(true)
    expect(zoom.zoom.drag.modifierKey).toBeUndefined()
    expect(zoom.pan.modifierKey).toBe('shift')
    expect(zoom.zoom.wheel.modifierKey).toBe('ctrl')
    expect(wrapper.text()).toContain('Drag across the chart to zoom in')
  })

  it('shows no reset and emits no zoom when a gesture ends on the original window', async () => {
    const wrapper = mount(TimeSeriesChart, { props: { series: [temperature], label: 'a', zoomable: true } })
    await flushPromises()
    Object.assign(last(), { isZoomedOrPanned: () => false })
    last().config.options.plugins.zoom.pan.onPanComplete({ chart: last() })
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('zoom')).toBeUndefined()
    expect(wrapper.findAll('button').some((b) => b.text() === 'Reset zoom')).toBe(false)
  })

  it('hovers one point per visible series, the drawn one nearest the cursor', () => {
    const series = (xs: Array<[number, boolean?]>) => ({ data: xs.map(([x, skip]) => ({ x, skip: !!skip })) })
    const metas = [series([[100], [104], [108]]), series([[101], [105, true], [109]]), series([[103]])]
    const chart = {
      chartArea: { left: 0, right: 500 },
      data: { datasets: [{}, {}, {}] },
      isDatasetVisible: (i: number) => i !== 2,
      getDatasetMeta: (i: number) => metas[i],
    }
    // At x 107 the skipped gap (105) would tie with 109 if gaps counted.
    const items = nearestPerSeries(chart as never, { x: 107 } as never, {} as never)
    expect(items.map((item) => [item.datasetIndex, item.index])).toEqual([
      [0, 2],
      [1, 2],
    ])
    expect(nearestPerSeries(chart as never, { x: 600 } as never, {} as never)).toEqual([])
  })

  it('destroys the chart on unmount', async () => {
    const wrapper = mount(TimeSeriesChart, { props: { series: [temperature], label: 'a' } })
    await flushPromises()
    const instance = last()
    wrapper.unmount()
    expect(instance.destroy).toHaveBeenCalled()
  })
})

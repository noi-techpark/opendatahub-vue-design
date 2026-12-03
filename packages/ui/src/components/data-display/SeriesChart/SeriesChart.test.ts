// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { defineComponent, h, ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { seriesStyle } from './model/seriesStyle'
import SeriesChart from './SeriesChart.vue'
import type { ChartSeries, NumberSeries, StringSeries } from './model/types'
import { provideChartCursor } from './composables/useChartCursor'
import { defaultSeriesChartLabels } from './model/text'

// happy-dom lays nothing out: the chart is given its size, as a page would
const size = vi.hoisted(() => ({ width: 960, height: 400 }))
// Whether the screen is at least md wide; a phone unless a test says so
const media = vi.hoisted(() => ({ desktop: false }))
vi.mock('../../../utils/useMediaQuery', async () => {
  const { shallowRef } = await import('vue')
  return { useMediaQuery: () => shallowRef(media.desktop) }
})
vi.mock('../../../utils/useElementSize', async () => {
  const { shallowRef } = await import('vue')
  return { useElementSize: () => ({ width: shallowRef(size.width), height: shallowRef(size.height) }) }
})

const MIN = 60_000
const from = Date.UTC(2026, 10, 24, 12)
const range = { from, to: from + 24 * 60 * MIN }

const line = (key: string, unit: string, start = 40): NumberSeries => ({
  key,
  kind: 'number',
  label: key,
  unit,
  period: 300,
  points: Array.from({ length: 289 }, (_, i) => ({
    t: from + i * 5 * MIN,
    value: start + (i % 20),
  })),
})

const band: StringSeries = {
  key: 'level',
  kind: 'string',
  label: 'Estimated occupancy level',
  period: 1800,
  points: Array.from({ length: 49 }, (_, i) => ({
    t: from + i * 30 * MIN,
    value: i < 24 ? 'MEDIUM' : 'LOW',
  })),
}

const mountChart = (props: { series: ChartSeries[] } & Partial<InstanceType<typeof SeriesChart>['$props']>) =>
  mount(SeriesChart, {
    props: { range, locale: 'en-GB', ...props },
    attachTo: document.body,
  })

type Wrapper = ReturnType<typeof mountChart>

const plot = (wrapper: Wrapper) => wrapper.get('[data-testid="series-chart-plot"]')

const cursorOf = (wrapper: Wrapper) => Number(plot(wrapper).attributes('aria-valuenow'))

describe('SeriesChart states', () => {
  it('shows the error instead of the chart', () => {
    const wrapper = mountChart({
      series: [line('a', '%')],
      error: 'The range is too long',
    })
    expect(wrapper.get('[role="alert"]').text()).toBe('The range is too long')
    expect(wrapper.find('svg').exists()).toBe(false)
  })

  it('says when it has no series', () => {
    const wrapper = mountChart({ series: [] })
    expect(wrapper.text()).toContain(defaultSeriesChartLabels.noSeries)
  })

  it('keeps the legend while the first values load', () => {
    const wrapper = mountChart({
      series: [{ ...line('a', '%'), points: [] }],
      loading: true,
    })
    expect(wrapper.get('[role="status"]').text()).toBe(defaultSeriesChartLabels.loading)
    expect(wrapper.findAll('[data-testid="chart-legend-item"]')).toHaveLength(1)
    expect(wrapper.find('[data-testid="chart-readout"]').exists()).toBe(false)
    expect(wrapper.attributes('aria-busy')).toBe('true')
  })

  it('says when the range holds no value', () => {
    const wrapper = mountChart({ series: [{ ...line('a', '%'), points: [] }] })
    expect(wrapper.text()).toContain(defaultSeriesChartLabels.noValues)
    expect(wrapper.find('svg[role="slider"]').exists()).toBe(false)
  })

  it('treats values that cannot be drawn as none', () => {
    const wrapper = mountChart({
      series: [
        {
          ...line('a', '%'),
          points: [{ t: from, value: Number.NaN }],
        },
      ],
    })
    expect(wrapper.attributes('data-state')).toBe('empty')
  })
})

describe('SeriesChart drawing', () => {
  it('draws a line per series and names each axis', () => {
    const wrapper = mountChart({
      series: [line('a', '%'), line('b', '%'), line('c', '', 1000)],
    })
    expect(wrapper.findAll('[data-testid="series-chart-line"]')).toHaveLength(3)
    expect(wrapper.findAll('[data-testid="series-chart-unit"]').map((u) => u.text())).toEqual(['%'])
    expect(wrapper.get('[data-testid="series-chart-count"]').text()).toBe('867 values')
  })

  it('puts the unit in each legend entry', () => {
    const wrapper = mountChart({ series: [line('a', '%'), band] })
    const items = wrapper.findAll('[data-testid="chart-legend-item"]')
    expect(items[0]!.get('b').text()).toBe('a')
    expect(items[0]!.get('[data-testid="chart-legend-unit"]').text()).toBe('· %')
    expect(items[0]!.attributes('title')).toBe('a, in %')
    expect(items[1]!.text()).toBe('Estimated occupancy level')
  })

  it('places the right ticks on the gridlines of the left axis', () => {
    const wrapper = mountChart({
      series: [line('a', '%'), line('b', 'kW', 1000)],
    })
    const gridY = wrapper.findAll('[data-testid="series-chart-gridline"]').map((l) => l.attributes('y1'))
    const tickY = (anchor: string) =>
      wrapper.findAll(`text[text-anchor="${anchor}"].fill-ink-muted`).map((t) => String(Number(t.attributes('y')) - 4))
    expect(tickY('end')).toEqual(gridY)
    expect(tickY('start')).toEqual(gridY)
  })

  it('draws decimated when the plot is narrower than the values', () => {
    const long: NumberSeries = {
      ...line('a', '%'),
      points: Array.from({ length: 1441 }, (_, i) => ({
        t: from + i * MIN,
        value: i % 37,
      })),
    }
    const wrapper = mountChart({ series: [long] })
    expect(wrapper.get('[data-testid="series-chart-count"]').text()).toBe('1,441 values, drawn decimated')
  })

  it('sees values appended in place to the same array', async () => {
    const live = line('a', '%')
    const points = live.points as { t: number; value: number }[]
    const wrapper = mountChart({ series: [live] })
    points.push({ t: range.to, value: 99 })
    await wrapper.setProps({ series: [{ ...live }] })
    expect(wrapper.get('[data-testid="series-chart-count"]').text()).toBe('290 values')
  })

  it('names the series of a third unit it leaves out', () => {
    const wrapper = mountChart({
      series: [line('a', '%'), line('b', '°C'), line('c', 'µg/m³')],
    })
    expect(wrapper.findAll('[data-testid="series-chart-line"]')).toHaveLength(2)
    expect(wrapper.get('[data-testid="series-chart-hidden"]').text()).toBe('Not drawn, a chart shows at most two units: c')
  })

  it('keeps the look a page gives a series with styleIndex', () => {
    const wrapper = mountChart({
      series: [{ ...line('a', '%'), styleIndex: 9 }],
    })
    const path = wrapper.get('[data-testid="series-chart-line"]')
    expect(path.classes()).toContain(seriesStyle(9).stroke)
    expect(path.attributes('stroke-dasharray')).toBe(seriesStyle(9).dash)
  })

  it('draws a text series as a band with a labelled segment per state', () => {
    const wrapper = mountChart({ series: [band] })
    const segments = wrapper.findAll('[data-testid="series-chart-band-segment"]')
    expect(segments.map((s) => s.find('text').text())).toEqual(['MEDIUM', 'LOW'])
    expect(segments[0]!.get('title').text()).toMatch(/^MEDIUM, /)
  })

  it('marks now and shades what follows only when now is in the range', () => {
    const inside = mountChart({
      series: [line('a', '%')],
      now: from + 12 * 60 * MIN,
    })
    expect(inside.find('[data-testid="series-chart-now"]').exists()).toBe(true)
    const after = mountChart({ series: [line('a', '%')], now: range.to + 1 })
    expect(after.find('[data-testid="series-chart-now"]').exists()).toBe(false)
  })

  it('has a hidden table with one row per series', () => {
    const wrapper = mountChart({ series: [line('a', '%'), band] })
    const rows = wrapper.findAll('[data-testid="chart-summary"] tbody tr')
    expect(rows.map((r) => r.get('th').text())).toEqual(['a', 'Estimated occupancy level'])
    expect(rows[0]!.findAll('td')[1]!.text()).toBe('40 % to 59 %')
    expect(rows[1]!.findAll('td')[1]!.text()).toBe('LOW, MEDIUM')
  })
})

describe('SeriesChart keyboard and screen reader', () => {
  it('reads every series at the cursor moved with the keyboard', async () => {
    const wrapper = mountChart({ series: [line('a', '%'), band] })
    expect(plot(wrapper).attributes('aria-label')).toBe(defaultSeriesChartLabels.cursorLabel)
    await plot(wrapper).trigger('keydown', { key: 'Home' })
    expect(wrapper.findAll('[data-testid="chart-readout-value"]').map((v) => v.text())).toEqual(['40 %', 'MEDIUM'])
    expect(plot(wrapper).attributes('aria-valuetext')).toMatch(/, a: 40 %; Estimated occupancy level: MEDIUM$/)
    // The slider carries it all, so the live region does not repeat it
    expect(wrapper.get('[data-testid="series-chart-live"]').text()).toBe('')
  })

  it('keeps the slider to the time with more than three series', async () => {
    const wrapper = mountChart({
      series: [line('a', '%'), line('b', '%'), line('c', '%'), band],
    })
    await plot(wrapper).trigger('keydown', { key: 'End' })
    expect(plot(wrapper).attributes('aria-valuetext')).toMatch(/^\d\d\/\d\d\/\d{4}, \d\d:\d\d$/)
    expect(wrapper.get('[data-testid="series-chart-live"]').text()).toMatch(/c: \d+ %; Estimated occupancy level: LOW$/)
  })

  it('steps later with ArrowUp and earlier with ArrowDown', async () => {
    const wrapper = mountChart({ series: [line('a', '%')] })
    await plot(wrapper).trigger('keydown', { key: 'Home' })
    await plot(wrapper).trigger('keydown', { key: 'ArrowUp' })
    expect(cursorOf(wrapper)).toBe(from + (range.to - from) / 100)
    await plot(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expect(cursorOf(wrapper)).toBe(from)
  })

  it('clears with Escape, and leaves Escape alone without a cursor', async () => {
    const wrapper = mountChart({ series: [line('a', '%')] })
    const idle = new KeyboardEvent('keydown', {
      key: 'Escape',
      cancelable: true,
    })
    plot(wrapper).element.dispatchEvent(idle)
    expect(idle.defaultPrevented).toBe(false)
    await plot(wrapper).trigger('keydown', { key: 'End' })
    expect(wrapper.find('[data-testid="series-chart-cursor"]').exists()).toBe(true)
    const clear = new KeyboardEvent('keydown', {
      key: 'Escape',
      cancelable: true,
    })
    plot(wrapper).element.dispatchEvent(clear)
    await wrapper.vm.$nextTick()
    expect(clear.defaultPrevented).toBe(true)
    expect(wrapper.find('[data-testid="series-chart-cursor"]').exists()).toBe(false)
  })

  it('keeps aria-valuenow inside the range', () => {
    const shared = ref<number>(range.to + 60 * MIN)
    const Page = defineComponent({
      setup() {
        provideChartCursor(shared)
        return () => h(SeriesChart, { series: [line('a', '%')], range })
      },
    })
    const wrapper = mount(Page)
    expect(Number(wrapper.get('[data-testid="series-chart-plot"]').attributes('aria-valuenow'))).toBe(range.to)
  })
})

describe('SeriesChart pointer', () => {
  const pointer = (pointerType: string, clientX: number, clientY = 50) => ({
    pointerType,
    pointerId: 1,
    clientX,
    clientY,
  })

  const withCapture = (wrapper: Wrapper) => {
    const capture = vi.fn()
    ;(plot(wrapper).element as SVGElement).setPointerCapture = capture
    return capture
  }

  it('follows a mouse without a press and captures a pressed one', async () => {
    const wrapper = mountChart({ series: [line('a', '%')] })
    const capture = withCapture(wrapper)
    await plot(wrapper).trigger('pointermove', pointer('mouse', 300))
    const hovered = cursorOf(wrapper)
    expect(hovered).toBeGreaterThan(from)
    expect(capture).not.toHaveBeenCalled()
    await plot(wrapper).trigger('pointerdown', pointer('mouse', 500))
    expect(capture).toHaveBeenCalledWith(1)
    expect(cursorOf(wrapper)).toBeGreaterThan(hovered)
  })

  it('leaves the cursor alone while a finger scrolls the page', async () => {
    const wrapper = mountChart({ series: [line('a', '%')] })
    await plot(wrapper).trigger('pointerdown', pointer('touch', 300, 50))
    await plot(wrapper).trigger('pointermove', pointer('touch', 302, 90))
    await plot(wrapper).trigger('pointerup', pointer('touch', 302, 120))
    expect(wrapper.find('[data-testid="series-chart-cursor"]').exists()).toBe(false)
  })

  it('reads the moment a finger taps', async () => {
    const wrapper = mountChart({ series: [line('a', '%')] })
    const capture = withCapture(wrapper)
    await plot(wrapper).trigger('pointerdown', pointer('touch', 300))
    expect(wrapper.find('[data-testid="series-chart-cursor"]').exists()).toBe(false)
    await plot(wrapper).trigger('pointerup', pointer('touch', 301))
    expect(wrapper.find('[data-testid="series-chart-cursor"]').exists()).toBe(true)
    expect(capture).not.toHaveBeenCalled()
  })

  it('forgets a touch the browser cancels', async () => {
    const wrapper = mountChart({ series: [line('a', '%')] })
    await plot(wrapper).trigger('pointerdown', pointer('touch', 300))
    await plot(wrapper).trigger('pointercancel', pointer('touch', 300))
    await plot(wrapper).trigger('pointerup', pointer('touch', 300))
    expect(wrapper.find('[data-testid="series-chart-cursor"]').exists()).toBe(false)
  })

  it('follows a finger that drags sideways, with capture', async () => {
    const wrapper = mountChart({ series: [line('a', '%')] })
    const capture = withCapture(wrapper)
    await plot(wrapper).trigger('pointerdown', pointer('touch', 300))
    await plot(wrapper).trigger('pointermove', pointer('touch', 340, 52))
    expect(capture).toHaveBeenCalledWith(1)
    const first = cursorOf(wrapper)
    await plot(wrapper).trigger('pointermove', pointer('touch', 600, 70))
    expect(cursorOf(wrapper)).toBeGreaterThan(first)
  })
})

describe('SeriesChart shared cursor', () => {
  it('shares the cursor between charts under one provider', async () => {
    const shared = ref<number>()
    const Page = defineComponent({
      setup() {
        provideChartCursor(shared)
        return () => [h(SeriesChart, { series: [line('a', '%')], range }), h(SeriesChart, { series: [band], range })]
      },
    })
    const wrapper = mount(Page)
    const [first, second] = wrapper.findAll('[data-testid="series-chart-plot"]')
    await first!.trigger('keydown', { key: 'End' })
    expect(shared.value).toBe(range.to)
    expect(second!.attributes('aria-valuetext')).toMatch(/LOW$/)
  })

  it('keeps its own cursor without a provider', async () => {
    const first = mountChart({ series: [line('a', '%')] })
    const second = mountChart({ series: [line('b', '%')] })
    await plot(first).trigger('keydown', { key: 'End' })
    expect(plot(second).attributes('aria-valuetext')).toBe(defaultSeriesChartLabels.hint)
  })
})

describe('SeriesChart legend and tooltip', () => {
  const pointer = (pointerType: string, clientX: number) => ({
    pointerType,
    pointerId: 1,
    clientX,
    clientY: 50,
  })

  const withStations = (): ChartSeries[] => [
    { ...line('occ', '%'), label: 'Occupied', detail: 'Parcheggio Via Dante' },
    { ...band, label: 'Occupancy level', detail: 'Rüthi SG' },
  ]

  const tooltip = (wrapper: Wrapper) => wrapper.find('[data-testid="chart-tooltip"]')

  beforeEach(() => {
    media.desktop = true
  })

  afterEach(() => {
    media.desktop = false
  })

  it('names the station of each series apart from its data type', () => {
    const wrapper = mountChart({ series: withStations() })
    const items = wrapper.findAll('[data-testid="chart-legend-item"]')
    expect(items.map((i) => i.get('b').text())).toEqual(['Occupied', 'Occupancy level'])
    expect(items.map((i) => i.get('[data-testid="chart-legend-detail"]').text())).toEqual(['· Parcheggio Via Dante', '· Rüthi SG'])
    // Nothing is cut: a long entry wraps inside its own line
    expect(items[0]!.get('[data-testid="chart-legend-toggle"]').classes()).toContain('flex-wrap')
    expect(items[0]!.get('b').classes()).toContain('break-words')
    expect(items[0]!.get('b').classes()).not.toContain('truncate')
  })

  it('holds the summary table in a block that clips it, away from the legend', () => {
    const wrapper = mountChart({ series: [line('a', '%')] })
    const table = wrapper.get('[data-testid="chart-summary"]')
    expect(table.element.parentElement?.classList).toContain('sr-only')
    expect(table.classes()).not.toContain('sr-only')
  })

  it('lists every series with its station and value beside a hovering mouse', async () => {
    const wrapper = mountChart({ series: withStations() })
    expect(tooltip(wrapper).exists()).toBe(false)
    await plot(wrapper).trigger('pointerenter', pointer('mouse', 200))
    await plot(wrapper).trigger('pointermove', pointer('mouse', 200))
    expect(
      tooltip(wrapper)
        .findAll('[data-testid="chart-tooltip-reading"]')
        .map((r) => r.text()),
    ).toEqual([expect.stringMatching(/^Occupied · Parcheggio Via Dante: \d+ %$/), 'Occupancy level · Rüthi SG: MEDIUM'])
    expect(tooltip(wrapper).attributes('aria-hidden')).toBe('true')
    await plot(wrapper).trigger('pointerleave', pointer('mouse', 200))
    expect(tooltip(wrapper).exists()).toBe(false)
  })

  it('sits on the side of the cursor with more room', async () => {
    const wrapper = mountChart({ series: withStations() })
    await plot(wrapper).trigger('pointerenter', pointer('mouse', 100))
    await plot(wrapper).trigger('pointermove', pointer('mouse', 100))
    expect(tooltip(wrapper).attributes('data-side')).toBe('right')
    expect(tooltip(wrapper).attributes('style')).toContain('left:')
    await plot(wrapper).trigger('pointermove', pointer('mouse', 900))
    expect(tooltip(wrapper).attributes('data-side')).toBe('left')
    expect(tooltip(wrapper).attributes('style')).toContain('right:')
  })

  it('shows none for a finger, and keeps the line under the legend', async () => {
    const wrapper = mountChart({ series: withStations() })
    await plot(wrapper).trigger('pointerenter', pointer('touch', 300))
    await plot(wrapper).trigger('pointerdown', pointer('touch', 300))
    await plot(wrapper).trigger('pointerup', pointer('touch', 301))
    expect(tooltip(wrapper).exists()).toBe(false)
    expect(wrapper.find('[data-testid="chart-readout"]').exists()).toBe(true)
  })

  it('shows none on a narrow screen, where the line under the legend reads', async () => {
    media.desktop = false
    const wrapper = mountChart({ series: withStations() })
    await plot(wrapper).trigger('pointerenter', pointer('mouse', 200))
    await plot(wrapper).trigger('pointermove', pointer('mouse', 200))
    expect(tooltip(wrapper).exists()).toBe(false)
    expect(wrapper.findAll('[data-testid="chart-readout-value"]')).toHaveLength(2)
  })

  it('keeps the line under the legend beside the tooltip when asked to', async () => {
    const wrapper = mount(SeriesChart, {
      props: { range, locale: 'en-GB', series: withStations(), valueRow: true },
      attachTo: document.body,
    })
    await plot(wrapper).trigger('pointerenter', pointer('mouse', 200))
    await plot(wrapper).trigger('pointermove', pointer('mouse', 200))
    expect(tooltip(wrapper).exists()).toBe(true)
    expect(wrapper.find('[data-testid="chart-readout"]').exists()).toBe(true)
  })

  it('replaces the line under the legend on a desktop, and Escape dismisses it', async () => {
    const wrapper = mountChart({ series: withStations() })
    expect(wrapper.find('[data-testid="chart-readout"]').exists()).toBe(false)
    await plot(wrapper).trigger('pointerenter', pointer('mouse', 200))
    await plot(wrapper).trigger('pointermove', pointer('mouse', 200))
    expect(tooltip(wrapper).exists()).toBe(true)
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await wrapper.vm.$nextTick()
    expect(tooltip(wrapper).exists()).toBe(false)
  })

  it('shows on keyboard focus and keeps the live region', async () => {
    const wrapper = mountChart({
      series: [...withStations(), line('b', '%'), line('c', '%')],
    })
    await plot(wrapper).trigger('focus')
    await plot(wrapper).trigger('keydown', { key: 'Home' })
    expect(tooltip(wrapper).exists()).toBe(true)
    expect(wrapper.get('[data-testid="series-chart-live"]').text()).toContain('Occupancy level · Rüthi SG: MEDIUM')
  })
})

describe('SeriesChart words and slots', () => {
  it('writes its own strings from the labels it is given', () => {
    const wrapper = mountChart({ series: [], labels: { noSeries: 'Nessuna serie.' } })
    expect(wrapper.text()).toBe('Nessuna serie.')
  })

  it('writes dates the way the page asks', async () => {
    const wrapper = mountChart({ series: [line('a', '%'), band], formatDateTime: (ms: number) => `@${ms}` })
    await plot(wrapper).trigger('keydown', { key: 'Home' })
    expect(plot(wrapper).attributes('aria-valuetext')).toMatch(/^@\d+, a: /)
    expect(wrapper.get('[data-testid="chart-summary"] caption').text()).toBe(`Values from @${range.from} to @${range.to}`)
  })

  it('lets a slot replace each message', () => {
    const slots = {
      error: ({ message }: { message: string }) => `failed: ${message}`,
      'no-series': () => 'pick a series',
      loading: () => 'please wait',
      empty: () => 'nothing here',
    }
    const text = (props: Partial<Parameters<typeof mountChart>[0]>) =>
      mount(SeriesChart, { props: { range, series: [], ...props }, slots }).text()
    expect(text({ series: [line('a', '%')], error: 'boom' })).toBe('failed: boom')
    expect(text({})).toBe('pick a series')
    expect(text({ series: [{ ...line('a', '%'), points: [] }], loading: true })).toContain('please wait')
    expect(text({ series: [{ ...line('a', '%'), points: [] }] })).toContain('nothing here')
  })
})

describe('SeriesChart with many series', () => {
  const many = (count: number) =>
    Array.from({ length: count }, (_, i) => ({ ...line(`s${i}`, '°C', i * 10), label: `Station ${i}` }))
  const legendItems = (wrapper: Wrapper) => wrapper.findAll('[data-testid="chart-legend-item"]')
  const lines = (wrapper: Wrapper) => wrapper.findAll('[data-testid="series-chart-line"]')

  beforeEach(() => {
    media.desktop = true
  })

  afterEach(() => {
    media.desktop = false
  })

  it('keeps a short legend as it is, with no search', () => {
    const wrapper = mountChart({ series: many(3) })
    expect(wrapper.find('[data-testid="chart-legend-filter"]').exists()).toBe(false)
    expect(wrapper.get('[data-testid="chart-legend"]').classes()).not.toContain('overflow-y-auto')
  })

  it('scrolls a long legend and finds a series by its name', async () => {
    const wrapper = mountChart({ series: many(100) })
    expect(lines(wrapper)).toHaveLength(100)
    expect(wrapper.get('[data-testid="chart-legend"]').classes()).toContain('overflow-y-auto')
    await wrapper.get('[data-testid="chart-legend-filter"]').setValue('station 42')
    expect(legendItems(wrapper).map((i) => i.get('b').text())).toEqual(['Station 42'])
    await wrapper.get('[data-testid="chart-legend-filter"]').setValue('nothing')
    expect(wrapper.find('[data-testid="chart-legend-none"]').exists()).toBe(true)
  })

  it('hides and shows a series from its legend entry, keeping the others in their style', async () => {
    const wrapper = mountChart({ series: many(12) })
    const before = lines(wrapper)[11]!.classes()
    const toggle = () => legendItems(wrapper)[3]!.get('[data-testid="chart-legend-toggle"]')
    await toggle().trigger('click')
    expect(toggle().attributes('aria-pressed')).toBe('false')
    expect(lines(wrapper)).toHaveLength(11)
    expect(lines(wrapper)[10]!.classes()).toEqual(before)
    expect(wrapper.get('[data-testid="chart-legend-shown"]').text()).toContain('11 of 12 series shown')
    await wrapper.get('[data-testid="chart-legend-show-all"]').trigger('click')
    expect(lines(wrapper)).toHaveLength(12)
  })

  it('takes its hidden series from v-model:hidden and reports each change without hiding by itself', async () => {
    const wrapper = mountChart({ series: many(12), hidden: ['s2', 'gone'], 'onUpdate:hidden': () => {} })
    expect(lines(wrapper)).toHaveLength(11)
    expect(legendItems(wrapper)[2]!.get('[data-testid="chart-legend-toggle"]').attributes('aria-pressed')).toBe('false')
    expect(wrapper.get('[data-testid="chart-legend-shown"]').text()).toContain('11 of 12 series shown')

    await legendItems(wrapper)[5]!.get('[data-testid="chart-legend-toggle"]').trigger('click')
    expect(wrapper.emitted('update:hidden')).toEqual([[['s2', 'gone', 's5']]])
    expect(lines(wrapper)).toHaveLength(11)

    await wrapper.setProps({ hidden: ['s2', 'gone', 's5'] })
    expect(lines(wrapper)).toHaveLength(10)
    await legendItems(wrapper)[2]!.get('[data-testid="chart-legend-toggle"]').trigger('click')
    expect(wrapper.emitted('update:hidden')!.at(-1)).toEqual([['gone', 's5']])
    await wrapper.get('[data-testid="chart-legend-show-all"]').trigger('click')
    expect(wrapper.emitted('update:hidden')!.at(-1)).toEqual([[]])
  })

  it('singles out the line of the entry pointed at, drawn over the others', async () => {
    const wrapper = mountChart({ series: many(5) })
    await legendItems(wrapper)[1]!.get('[data-testid="chart-legend-toggle"]').trigger('pointerenter')
    const drawn = lines(wrapper)
    expect(drawn.at(-1)!.attributes('stroke-width')).toBe('2.5')
    expect(drawn.slice(0, -1).every((l) => l.classes().includes('opacity-15'))).toBe(true)
    await legendItems(wrapper)[1]!.get('[data-testid="chart-legend-toggle"]').trigger('pointerleave')
    expect(lines(wrapper).some((l) => l.classes().includes('opacity-15'))).toBe(false)
  })

  it('reads at most eight series in the tooltip, those nearest the pointer, and counts the rest', async () => {
    const wrapper = mountChart({ series: many(30) })
    const at = { pointerType: 'mouse', pointerId: 1, clientX: 400, clientY: 20 }
    await plot(wrapper).trigger('pointerenter', at)
    await plot(wrapper).trigger('pointermove', at)
    const tooltip = wrapper.get('[data-testid="chart-tooltip"]')
    const read = tooltip.findAll('[data-testid="chart-tooltip-reading"]').map((r) => r.text().split(':')[0])
    expect(read).toHaveLength(8)
    // The pointer is near the top, where the highest lines run
    expect(read).toContain('Station 29')
    expect(tooltip.get('[data-testid="chart-tooltip-more"]').text()).toBe('and 22 more')
  })
})

describe('SeriesChart gaps', () => {
  // On change: 231 at 12:00, 240 at 12:05, then nothing until 18:00
  const onChange: NumberSeries = {
    ...line('free', 'spaces'),
    points: [
      { t: from, value: 231 },
      { t: from + 5 * MIN, value: 240 },
      { t: from + 6 * 60 * MIN, value: 236 },
    ],
  }
  const pathOf = (wrapper: Wrapper) => wrapper.get('[data-testid="series-chart-line"]').attributes('d') ?? ''
  const dotsOf = (wrapper: Wrapper) => wrapper.findAll('[data-testid="series-chart-dots"] circle')

  it('breaks the line at a pause by default, without dots', () => {
    const wrapper = mountChart({ series: [onChange] })
    expect(pathOf(wrapper).match(/M/g)).toHaveLength(2)
    expect(pathOf(wrapper)).not.toContain('H')
    expect(dotsOf(wrapper)).toHaveLength(0)
  })

  it('holds each value until the next as one step line, dotting every value', () => {
    const wrapper = mountChart({ series: [onChange], gaps: 'hold' })
    expect(pathOf(wrapper).match(/M/g)).toHaveLength(1)
    expect(pathOf(wrapper)).toMatch(/H[\d.]+V[\d.]+H[\d.]+V[\d.]+$/)
    expect(dotsOf(wrapper)).toHaveLength(3)
  })

  it('connects the values with straight segments, dotting every value', () => {
    const wrapper = mountChart({ series: [onChange], gaps: 'connect' })
    expect(pathOf(wrapper).match(/M/g)).toHaveLength(1)
    expect(pathOf(wrapper)).not.toContain('H')
    expect(dotsOf(wrapper)).toHaveLength(3)
  })

  it('dots no line that is drawn decimated', () => {
    const long: NumberSeries = {
      ...line('a', '%'),
      points: Array.from({ length: 1441 }, (_, i) => ({ t: from + i * MIN, value: i % 37 })),
    }
    expect(dotsOf(mountChart({ series: [long], gaps: 'hold' }))).toHaveLength(0)
  })

  it('reads a held value with the time it was measured', async () => {
    const wrapper = mountChart({ series: [onChange], gaps: 'hold' })
    await plot(wrapper).trigger('keydown', { key: 'Home' })
    for (let i = 0; i < 10; i++) await plot(wrapper).trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.get('[data-testid="chart-readout-value"]').text()).toBe(`240 spaces · since ${new Date(from + 5 * MIN).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`)
  })

  it('writes only the time of a held value measured that day, even where the page fixes its dates', async () => {
    const wrapper = mountChart({ series: [onChange], gaps: 'hold', formatDateTime: (ms: number) => `@${ms}` })
    await plot(wrapper).trigger('keydown', { key: 'Home' })
    for (let i = 0; i < 10; i++) await plot(wrapper).trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.get('[data-testid="chart-readout-value"]').text()).toMatch(/^240 spaces · since \d\d:05$/)
  })

  it('ends the value axis past the highest value', () => {
    const wrapper = mountChart({ series: [{ ...onChange, points: [{ t: from, value: 0 }, { t: from + MIN, value: 240 }] }] })
    const ticks = wrapper.findAll('[data-testid="series-chart-plot"] text').map((t) => Number(t.text().replace(/,/g, '')))
    expect(Math.max(...ticks.filter(Number.isFinite))).toBeGreaterThan(240)
  })
})

const stationLine = (key: string, code: string, start: number): NumberSeries => ({
  ...line(key, '', start),
  label: 'free',
  detail: 'Bolzano / Bicibox individuali',
  code,
})

const legendTexts = (wrapper: Wrapper) => wrapper.findAll('[data-testid="chart-legend-toggle"]').map((e) => e.text())

describe('SeriesChart filling its container', () => {
  const plotHeight = (wrapper: Wrapper) => Number(plot(wrapper).attributes('height'))

  afterEach(() => {
    size.width = 960
    size.height = 400
  })

  it('keeps 200 px of plot by default, whatever the container', () => {
    size.height = 900
    const wrapper = mountChart({ series: [line('a', '%')] })
    expect(plotHeight(wrapper)).toBe(200 + 22 + 22)
    expect(wrapper.classes()).not.toContain('h-full')
  })

  it('gives the plot the height its container has left, below the axis and above the margin for the unit', () => {
    size.height = 300
    const wrapper = mountChart({ series: [line('a', '%')], fill: true })
    expect(plotHeight(wrapper)).toBe(300)
    expect(wrapper.classes()).toContain('h-full')
  })

  it('leaves room for the lanes of text series', () => {
    size.height = 400
    const wrapper = mountChart({ series: [line('a', '%'), band], fill: true })
    expect(plotHeight(wrapper)).toBe(400)
  })

  it('keeps the line of values two lines high, so a reading does not rescale the plot', () => {
    const readout = (fill: boolean) => mountChart({ series: [line('a', '%')], fill }).get('[data-testid="chart-readout"]').classes()
    expect(readout(true)).toContain('min-h-10')
    expect(readout(false)).toContain('min-h-5')
  })

  it('never shrinks the plot below a readable height', () => {
    size.height = 40
    const wrapper = mountChart({ series: [line('a', '%')], fill: true })
    expect(plotHeight(wrapper)).toBe(96 + 22 + 22)
  })

  it('draws more ticks in a taller plot', () => {
    const ticks = (height: number) => {
      size.height = height
      return mountChart({ series: [line('a', '%')], fill: true }).findAll('[data-testid="series-chart-gridline"]').length
    }
    expect(ticks(600)).toBeGreaterThan(ticks(200))
  })
})

describe('SeriesChart telling series apart', () => {
  const same = [stationLine('a', '2209', 5), stationLine('b', '2184', 9)]

  it('writes the code after the name when two entries would read the same', () => {
    const wrapper = mountChart({ series: same })
    expect(legendTexts(wrapper)).toEqual(['free· Bolzano / Bicibox individuali · 2209', 'free· Bolzano / Bicibox individuali · 2184'])
  })

  it('keeps only what differs with distinctLegend, and names the series whole in the table', () => {
    const wrapper = mountChart({ series: same, distinctLegend: true })
    expect(legendTexts(wrapper)).toEqual(['2209', '2184'])
    expect(wrapper.findAll('[data-testid="chart-legend-item"]')[0]!.attributes('title')).toBe('free · Bolzano / Bicibox individuali · 2209')
    expect(wrapper.text()).toContain('free · Bolzano / Bicibox individuali · 2184')
  })

  it('names each unit axis only when the unit is not empty', () => {
    const wrapper = mountChart({ series: same })
    expect(wrapper.find('[data-testid="series-chart-unit"]').exists()).toBe(false)
    expect(wrapper.text()).not.toMatch(/\bvalue\b/)
  })
})

describe('SeriesChart legend values', () => {
  afterEach(() => {
    size.width = 960
  })

  const series = [line('a', '%')]

  it('shows nothing beside the names unless asked', () => {
    const wrapper = mountChart({ series })
    expect(wrapper.find('[data-testid="chart-legend-latest"]').exists()).toBe(false)
  })

  it('shows the latest value of each series, and the range when the chart is wide', () => {
    const wrapper = mountChart({ series: [line('a', '%'), line('b', 'kW', 100)], legendValues: true })
    expect(wrapper.findAll('[data-testid="chart-legend-latest"]').map((e) => e.text())).toEqual(['48 %', '108 kW'])
    expect(wrapper.findAll('[data-testid="chart-legend-range"]').map((e) => e.text())).toEqual(['40 % – 59 %', '100 kW – 119 kW'])
  })

  it('drops the range, not the latest value, from the width of the chart rather than the screen', () => {
    size.width = 520
    const wrapper = mountChart({ series, legendValues: true })
    expect(wrapper.get('[data-testid="chart-legend-latest"]').text()).toBe('48 %')
    expect(wrapper.find('[data-testid="chart-legend-range"]').exists()).toBe(false)
  })

  it('reads the latest state of a text series', () => {
    const wrapper = mountChart({ series: [band], legendValues: true })
    expect(wrapper.get('[data-testid="chart-legend-latest"]').text()).toBe('LOW')
    expect(wrapper.find('[data-testid="chart-legend-range"]').exists()).toBe(false)
  })
})

describe('SeriesChart counting and dots', () => {
  it('leaves out the count line on request, keeping the count for the table', () => {
    const wrapper = mountChart({ series: [line('a', '%')], showCount: false })
    expect(wrapper.find('[data-testid="series-chart-count"]').exists()).toBe(false)
    expect(wrapper.text()).toContain('289')
  })

  const sparse: NumberSeries = { ...line('a', '%'), points: [0, 1, 2].map((i) => ({ t: from + i * 60 * MIN, value: i })) }
  const dots = (wrapper: Wrapper) => wrapper.findAll('[data-testid="series-chart-dots"] circle')

  it('dots the values of a broken line when asked, and of a held one never when told not to', () => {
    expect(dots(mountChart({ series: [sparse] }))).toHaveLength(0)
    expect(dots(mountChart({ series: [sparse], dots: true }))).toHaveLength(3)
    expect(dots(mountChart({ series: [sparse], gaps: 'hold' }))).toHaveLength(3)
    expect(dots(mountChart({ series: [sparse], gaps: 'hold', dots: false }))).toHaveLength(0)
  })
})

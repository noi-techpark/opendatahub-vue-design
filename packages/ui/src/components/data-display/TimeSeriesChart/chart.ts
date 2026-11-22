// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Chart, Interaction, LinearScale, LineController, LineElement, PointElement, Tooltip } from 'chart.js'
import type { ChartConfiguration, ChartOptions, InteractionItem, InteractionModeFunction, Plugin, Scale, TooltipModel } from 'chart.js'
import type { TimeSeries } from './TimeSeriesChart.vue'
import type { ChartTheme } from './theme'
import { timeTicks, tickFormatter, toTimestamp } from './timeAxis'

export type AxisPosition = 'default' | 'all-left' | 'all-right'
export type AxisId = 'y' | 'y1'

export interface Sample {
  x: number
  y: number | null
}

export interface PreparedSeries {
  id: string
  label: string
  unit?: string
  colour: string
  axisId: AxisId
  samples: Sample[]
  hidden: boolean
}

declare module 'chart.js' {
  interface InteractionModeMap {
    nearestPerSeries: InteractionModeFunction
  }
}

// chart.js's 'x' mode returns every point within the hit radius, so dense series show two values of
// the same series; this returns one point per visible series, the drawn one nearest the cursor.
export const nearestPerSeries: InteractionModeFunction = (chart, event) => {
  const x = event.x
  const area = chart.chartArea
  if (x === null || x === undefined || !area || x < area.left || x > area.right) return []
  const items: InteractionItem[] = []
  chart.data.datasets.forEach((_, datasetIndex) => {
    if (!chart.isDatasetVisible(datasetIndex)) return
    const elements = chart.getDatasetMeta(datasetIndex).data
    let best = -1
    let distance = Infinity
    elements.forEach((element, index) => {
      if ((element as { skip?: boolean }).skip) return
      const d = Math.abs(element.x - x)
      if (d < distance) {
        distance = d
        best = index
      }
    })
    if (best >= 0) items.push({ element: elements[best]!, datasetIndex, index: best })
  })
  return items
}

let registered = false

/** Registers only the pieces a line chart needs; called when a chart mounts, never at import time. */
export function ensureRegistered(): void {
  if (registered) return
  Chart.register(LineController, LineElement, PointElement, LinearScale, Tooltip)
  Interaction.modes.nearestPerSeries = nearestPerSeries
  registered = true
}

let zoomLoading: Promise<void> | undefined

/** Loads the optional zoom plugin on first use, so apps that never zoom do not need it installed. */
export function ensureZoomRegistered(): Promise<void> {
  zoomLoading ??= import('chartjs-plugin-zoom').then((module) => {
    Chart.register(module.default)
  })
  return zoomLoading
}

export function axisFor(series: TimeSeries, index: number, position: AxisPosition): AxisId {
  if (position === 'all-left') return 'y'
  if (position === 'all-right') return 'y1'
  if (series.axis) return series.axis === 'right' ? 'y1' : 'y'
  return index % 2 === 0 ? 'y' : 'y1'
}

export function prepareSeries(
  series: TimeSeries[],
  position: AxisPosition,
  colours: string[],
  hidden: ReadonlySet<string>,
): PreparedSeries[] {
  return series.map((item, index) => ({
    id: item.id,
    label: item.label,
    unit: item.unit,
    colour: colours[index] ?? '',
    axisId: axisFor(item, index, position),
    hidden: hidden.has(item.id),
    samples: item.points
      .map((p) => ({ x: toTimestamp(p.x), y: p.y === null || Number.isNaN(p.y) ? null : p.y }))
      .filter((p) => Number.isFinite(p.x))
      .sort((a, b) => a.x - b.x),
  }))
}

export interface OptionsInput {
  series: PreparedSeries[]
  theme: ChartTheme
  locale?: string
  wide: boolean
  animate: boolean
  beginAtZero: boolean
  zoomable: boolean
  onTooltip: (context: { chart: Chart; tooltip: TooltipModel<'line'> }) => void
  /** `changed` is false when a gesture ended on the original window, e.g. a drag that panned nowhere. */
  onZoom: (range: { start: number; end: number }, changed: boolean) => void
}

// Canvas text cannot use Tailwind classes; these mirror the `caption` text role (12px).
const FONT_SIZE = 12

const crosshair = (colour: string): Plugin<'line'> => ({
  id: 'crosshair',
  afterDatasetsDraw(chart) {
    const active = chart.tooltip?.getActiveElements()[0]
    const area = chart.chartArea
    if (!active || !area) return
    const { ctx } = chart
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(active.element.x, area.top)
    ctx.lineTo(active.element.x, area.bottom)
    ctx.lineWidth = 1
    ctx.strokeStyle = colour
    ctx.stroke()
    ctx.restore()
  },
})

function axisTitle(members: PreparedSeries[]): string {
  if (members.length === 1) {
    const [only] = members
    return only!.unit ? `${only!.label} (${only!.unit})` : only!.label
  }
  return [...new Set(members.map((m) => m.unit).filter(Boolean))].join(' / ')
}

export function buildOptions(input: OptionsInput): ChartOptions<'line'> {
  const { series, theme, wide } = input
  const number = new Intl.NumberFormat(input.locale)
  const onAxis = (id: AxisId) => series.filter((s) => s.axisId === id)
  const usedAxes = (['y', 'y1'] as const).filter((id) => onAxis(id).length > 0)
  const font = { family: theme.fontFamily, size: FONT_SIZE }
  const maxTicks = wide ? 8 : 4
  // Chart.js builds labels after `afterBuildTicks`, through `ticks.callback`, so the formatter chosen for the
  // current span is carried over in this variable.
  let formatTick = (value: number) => String(value)

  const yScale = (id: AxisId) => {
    const members = onAxis(id)
    const colour = members.length === 1 ? members[0]!.colour : theme.inkMuted
    return {
      type: 'linear' as const,
      display: members.length ? ('auto' as const) : false,
      position: id === 'y' ? ('left' as const) : ('right' as const),
      beginAtZero: input.beginAtZero,
      // Own padding instead of `grace`, which is applied after this hook and would push all-positive data below zero.
      afterDataLimits(scale: Scale) {
        const values = members.flatMap((m) => m.samples.map((p) => p.y)).filter((y): y is number => y !== null)
        const pad = (scale.max - scale.min) * 0.05
        scale.max += pad
        scale.min = values.length && Math.min(...values) >= 0 ? Math.max(0, scale.min - pad) : scale.min - pad
      },
      grid: { color: theme.line, drawOnChartArea: id === usedAxes[0] },
      border: { display: false },
      ticks: { color: colour, font, maxTicksLimit: wide ? 6 : 5, callback: (value: string | number) => number.format(Number(value)) },
      title: { display: wide && members.length > 0, text: axisTitle(members), color: colour, font: { ...font, weight: 700 } },
    }
  }

  const plugins: Record<string, unknown> = {
    legend: { display: false },
    tooltip: { enabled: false, mode: 'nearestPerSeries', intersect: false, external: input.onTooltip },
  }
  if (input.zoomable) {
    const done = ({ chart }: { chart: Chart }) => {
      const scale = chart.scales.x as Scale | undefined
      const changed = (chart as Chart & { isZoomedOrPanned?: () => boolean }).isZoomedOrPanned?.() ?? true
      if (scale) input.onZoom({ start: scale.min, end: scale.max }, changed)
    }
    plugins.zoom = {
      limits: { x: { min: 'original', max: 'original' } },
      pan: { enabled: true, mode: 'x', modifierKey: 'shift', onPanComplete: done },
      zoom: {
        mode: 'x',
        wheel: { enabled: true, modifierKey: 'ctrl' },
        pinch: { enabled: true },
        drag: { enabled: true, backgroundColor: theme.line, borderColor: theme.inkSubtle, borderWidth: 1 },
        onZoomComplete: done,
      },
    }
  }

  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: input.animate ? { duration: 250 } : false,
    parsing: false,
    normalized: true,
    font,
    color: theme.inkMuted,
    interaction: { mode: 'nearestPerSeries', intersect: false },
    layout: { padding: { top: 4, right: 4 } },
    plugins: plugins as ChartOptions<'line'>['plugins'],
    scales: {
      x: {
        type: 'linear',
        bounds: 'data',
        grid: { display: false },
        border: { color: theme.line },
        ticks: { color: theme.inkMuted, font, maxRotation: 0, autoSkip: false, padding: 6, callback: (value) => formatTick(Number(value)) },
        afterBuildTicks(scale) {
          const { values, unit } = timeTicks(scale.min, scale.max, maxTicks)
          formatTick = tickFormatter(input.locale, unit, scale.max - scale.min)
          scale.ticks = values.map((value) => ({ value }))
        },
      },
      y: yScale('y'),
      y1: yScale('y1'),
    },
  }
}

export function buildConfig(input: OptionsInput): ChartConfiguration<'line', Sample[]> {
  const { series, theme } = input
  const many = series.some((s) => s.samples.length > 60)
  return {
    type: 'line',
    plugins: [crosshair(theme.inkSubtle)],
    data: {
      datasets: series.map((s) => ({
        label: s.label,
        data: s.samples as unknown as Sample[],
        yAxisID: s.axisId,
        hidden: s.hidden,
        borderColor: s.colour,
        backgroundColor: s.colour,
        borderWidth: 2,
        borderJoin: 'round' as const,
        pointRadius: many ? 0 : 2.5,
        pointHoverRadius: 4,
        pointBackgroundColor: theme.surface,
        pointBorderColor: s.colour,
        pointBorderWidth: 1.5,
        pointHitRadius: 8,
        tension: 0,
        spanGaps: false,
      })),
    },
    options: buildOptions(input),
  }
}

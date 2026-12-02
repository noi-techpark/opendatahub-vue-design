// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { seriesStyle } from '../SeriesChart/model/seriesStyle'
import { defaultSeriesSparklineLabels } from './labels'
import SeriesSparkline from './SeriesSparkline.vue'

const range = { from: 0, to: 3_600_000 }

const mountSparkline = (props: Record<string, unknown> = {}) =>
  mount(SeriesSparkline, { props: { range, period: 1800, label: 'Occupancy', unit: '%', locale: 'en', ...props } })

describe('SeriesSparkline', () => {
  it('waits without a line until the values are there', () => {
    const wrapper = mountSparkline()
    expect(wrapper.attributes('data-state')).toBe('pending')
    expect(wrapper.find('svg').exists()).toBe(false)
  })

  it('shows a dash without values', () => {
    const wrapper = mountSparkline({ points: [] })
    expect(wrapper.attributes('data-state')).toBe('empty')
    expect(wrapper.text()).toContain('–')
    expect(wrapper.get('.sr-only').text()).toBe(defaultSeriesSparklineLabels.empty)
    expect(wrapper.find('[title]').exists()).toBe(false)
  })

  it('says why when the values could not be loaded', () => {
    const wrapper = mountSparkline({ failed: true })
    expect(wrapper.attributes('data-state')).toBe('failed')
    expect(wrapper.get('[title]').attributes('title')).toBe(defaultSeriesSparklineLabels.failed)
    expect(wrapper.get('.sr-only').text()).toBe(defaultSeriesSparklineLabels.failed)
  })

  it('draws the line inside its box and describes it', () => {
    const wrapper = mountSparkline({
      points: [
        { t: 0, value: 12 },
        { t: 1_800_000, value: 80 },
        { t: 3_600_000, value: 41 },
      ],
    })
    const svg = wrapper.get('svg')
    expect(svg.attributes('role')).toBe('img')
    expect(svg.classes()).not.toContain('overflow-visible')
    expect(svg.attributes('aria-label')).toBe('Occupancy: 12 % to 80 %, latest 41 %')
    expect(svg.get('path').attributes('d')).toBe('M0.00 22.00L50.00 2.00L100.00 13.47')
  })

  it('breaks at a gap by default and holds the value across it with gaps hold', () => {
    const points = [
      { t: 0, value: 10 },
      { t: 600_000, value: 20 },
      { t: 3_000_000, value: 30 },
    ]
    const props = { points, period: 300 }
    expect(mountSparkline(props).get('path').attributes('d')).toBe('M0.00 22.00L16.67 12.00M83.33 2.00h0')
    const held = mountSparkline({ ...props, gaps: 'hold' })
    expect(held.get('path').attributes('d')).toBe('M0.00 22.00H16.67V12.00H83.33V2.00')
    expect(held.findAll('circle')).toHaveLength(0)
  })

  it('ignores values that cannot be drawn', () => {
    const wrapper = mountSparkline({
      points: [
        { t: 0, value: Number.NaN },
        { t: 1_800_000, value: 5 },
      ],
    })
    expect(wrapper.get('svg').attributes('aria-label')).toBe('Occupancy: 5 % to 5 %, latest 5 %')
  })

  it('takes the colour of the series style it is given', () => {
    const points = [{ t: 0, value: 1 }]
    expect(mountSparkline({ points }).get('path').classes()).toContain(seriesStyle(0).stroke)
    expect(mountSparkline({ points, styleIndex: 2 }).get('path').classes()).toContain(seriesStyle(2).stroke)
  })

  it('writes the labels it is given and keeps the default of the rest', () => {
    const labels = { description: '{label}: da {min} a {max}, ultimo {latest}', empty: 'Nessun valore' }
    const points = [
      { t: 0, value: 1000 },
      { t: 1_800_000, value: 2000.5 },
    ]
    const ready = mountSparkline({ points, labels, locale: 'it', unit: '' })
    expect(ready.get('svg').attributes('aria-label')).toBe('Occupancy: da 1000 a 2000,5, ultimo 2000,5')
    expect(mountSparkline({ points: [], labels }).get('.sr-only').text()).toBe('Nessun valore')
    expect(mountSparkline({ failed: true, labels }).get('.sr-only').text()).toBe(defaultSeriesSparklineLabels.failed)
  })
})

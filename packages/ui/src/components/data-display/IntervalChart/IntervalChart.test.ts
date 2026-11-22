// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import IntervalChart from './IntervalChart.vue'

describe('IntervalChart', () => {
  it('describes the chart in words, since colour carries the meaning', () => {
    const wrapper = mount(IntervalChart, { props: { values: [20, 28], threshold: 30, label: 'Intervals over 24 h' } })
    expect(wrapper.get('[role="img"]').attributes('aria-label')).toBe('Intervals over 24 h')
  })

  it('draws bars above the threshold in the danger colour', () => {
    const wrapper = mount(IntervalChart, { props: { values: [20, 180, 28], threshold: 30, label: 'x' } })
    const bars = wrapper.findAll('[role="img"] > span.flex-1')
    expect(bars.map((b) => b.classes().includes('bg-danger'))).toEqual([false, true, false])
  })
})

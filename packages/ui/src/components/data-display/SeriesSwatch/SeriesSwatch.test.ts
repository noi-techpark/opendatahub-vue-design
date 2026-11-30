// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { seriesStyle } from '../SeriesChart/model/seriesStyle'
import SeriesSwatch from './SeriesSwatch.vue'

describe('SeriesSwatch', () => {
  it('draws a number series as its line with the colour of its style and a marker', () => {
    const look = seriesStyle(0)
    const wrapper = mount(SeriesSwatch, { props: { kind: 'number', look } })
    const line = wrapper.get('line')
    expect(line.classes()).toContain(look.stroke)
    expect(line.attributes('stroke-dasharray')).toBeUndefined()
    expect(wrapper.find('circle').classes()).toContain(look.fill)
  })

  it('dashes the line of the second round of the palette and changes the marker', () => {
    const look = seriesStyle(8)
    const wrapper = mount(SeriesSwatch, { props: { kind: 'number', look } })
    expect(wrapper.get('line').attributes('stroke-dasharray')).toBe(look.dash)
    expect(look.dash).toBeDefined()
  })

  it('draws a string series as three tinted bands, without a line', () => {
    const wrapper = mount(SeriesSwatch, { props: { kind: 'string', look: seriesStyle(0) } })
    expect(wrapper.findAll('rect')).toHaveLength(3)
    expect(wrapper.find('line').exists()).toBe(false)
    expect(wrapper.findAll('rect').map((r) => r.classes()[0])).toEqual(['fill-band-1', 'fill-band-2', 'fill-band-3'])
  })

  it('is hidden from assistive technology', () => {
    const wrapper = mount(SeriesSwatch, { props: { kind: 'number', look: seriesStyle(0) } })
    expect(wrapper.attributes('aria-hidden')).toBe('true')
  })
})

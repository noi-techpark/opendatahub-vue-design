// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Histogram from './Histogram.vue'

describe('Histogram', () => {
  it('draws one bar per value, scaled to the largest', () => {
    const wrapper = mount(Histogram, { props: { values: [1, 2, 4] } })
    const bars = wrapper.findAll('span')
    expect(bars).toHaveLength(3)
    expect((bars[2]!.element as HTMLElement).style.height).toBe('100%')
    expect((bars[1]!.element as HTMLElement).style.height).toBe('50%')
  })

  it('is decorative without a label and an image with one', () => {
    expect(mount(Histogram, { props: { values: [1] } }).attributes('aria-hidden')).toBe('true')
    const labelled = mount(Histogram, { props: { values: [1], label: 'Distribution' } })
    expect(labelled.attributes('role')).toBe('img')
    expect(labelled.attributes('aria-label')).toBe('Distribution')
  })
})

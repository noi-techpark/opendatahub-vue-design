// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SectionHeading from './SectionHeading.vue'

describe('SectionHeading', () => {
  it('SectionHeading renders the level, the eyebrow and the action only when given', () => {
    const plain = mount(SectionHeading, { props: { title: 'Explore' } })
    expect(plain.find('h2').exists()).toBe(true)
    expect(plain.find('p').exists()).toBe(false)
    const full = mount(SectionHeading, { props: { title: 'Explore', eyebrow: 'Why', level: 3 }, slots: { action: '<a href="/x">All</a>' } })
    expect(full.find('h3').exists()).toBe(true)
    expect(full.text()).toContain('Why')
    expect(full.find('a').text()).toBe('All')
  })

  it('shows the description under the title and keeps it out of the heading', () => {
    const wrapper = mount(SectionHeading, { props: { title: 'Parking', description: 'Updated every few minutes.' } })
    expect(wrapper.get('h2').text()).toBe('Parking')
    expect(wrapper.get('p').text()).toBe('Updated every few minutes.')
  })
})

// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SectionNav from './SectionNav.vue'

const items = [
  { label: 'Identity', href: '#identity' },
  { label: 'Texts', href: '#texts', current: true },
  { label: 'Classification', href: '#classification' },
]

describe('SectionNav', () => {
  it('is a navigation landmark with the given name and one link per section', () => {
    const wrapper = mount(SectionNav, { props: { items, label: 'Sections' } })
    expect(wrapper.find('nav').attributes('aria-label')).toBe('Sections')
    expect(wrapper.findAll('a').map((link) => [link.text(), link.attributes('href')])).toEqual([
      ['Identity', '#identity'],
      ['Texts', '#texts'],
      ['Classification', '#classification'],
    ])
  })

  it('marks only the current section', () => {
    const wrapper = mount(SectionNav, { props: { items, label: 'Sections' } })
    const current = wrapper.findAll('a').filter((link) => link.attributes('aria-current'))
    expect(current).toHaveLength(1)
    expect(current[0]!.text()).toBe('Texts')
    expect(current[0]!.attributes('aria-current')).toBe('location')
  })
})

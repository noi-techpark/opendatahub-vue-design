// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import TabNav from './TabNav.vue'

const items = [
  { label: 'Overview', href: '/d/overview', current: true },
  { label: 'Schema', href: '/d/schema', count: 14 },
]

describe('TabNav', () => {
  it('is a labelled navigation of links', () => {
    const wrapper = mount(TabNav, { props: { items, label: 'Distribution sections' } })
    expect(wrapper.get('nav').attributes('aria-label')).toBe('Distribution sections')
    expect(wrapper.findAll('a').map((a) => a.attributes('href'))).toEqual(['/d/overview', '/d/schema'])
  })

  it('marks only the current tab with aria-current', () => {
    const wrapper = mount(TabNav, { props: { items, label: 'Sections' } })
    const links = wrapper.findAll('a')
    expect(links[0]!.attributes('aria-current')).toBe('page')
    expect(links[1]!.attributes('aria-current')).toBeUndefined()
  })

  it('shows the count next to the label', () => {
    const wrapper = mount(TabNav, { props: { items, label: 'Sections' } })
    expect(wrapper.findAll('a')[1]!.text()).toBe('Schema 14')
  })

  it('scrolls sideways instead of wrapping', () => {
    const wrapper = mount(TabNav, { props: { items, label: 'Sections' } })
    expect(wrapper.get('ul').classes()).toContain('overflow-x-auto')
  })

  it('pads the label equally above and below, so the underline does not push it off centre', () => {
    const wrapper = mount(TabNav, { props: { items, label: 'Sections' } })
    const classes = wrapper.get('a').classes()
    expect(classes).toContain('py-2')
    expect(classes.some((c) => /^p[tb]-/.test(c))).toBe(false)
  })
})

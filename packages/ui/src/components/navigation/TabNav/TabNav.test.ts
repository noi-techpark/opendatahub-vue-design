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

  // `overflow-x-auto` alone makes the vertical axis scrollable too: a pixel a child sticks out under
  // the strip became a vertical scrollbar thumb.
  it('scrolls sideways only, with no native scrollbar to change its height', () => {
    const wrapper = mount(TabNav, { props: { items, label: 'Sections' } })
    const classes = wrapper.get('ul').classes()
    expect(classes).toContain('overflow-x-auto')
    expect(classes).toContain('overflow-y-hidden')
    expect(classes).toContain('[scrollbar-width:none]')
    expect(classes).toContain('[&::-webkit-scrollbar]:hidden')
    expect(classes).not.toContain('border-b')
    expect(wrapper.get('ul').attributes('data-overflow')).toBe('none')
  })

  it('keeps every tab inside the strip and its focus ring inside the tab', () => {
    const wrapper = mount(TabNav, { props: { items, label: 'Sections' } })
    for (const link of wrapper.findAll('a')) {
      expect(link.classes().some((c) => c.startsWith('-m'))).toBe(false)
      expect(link.classes()).toContain('focus-visible:-outline-offset-2')
    }
  })

  it('pads the label equally above and below, so the underline does not push it off centre', () => {
    const wrapper = mount(TabNav, { props: { items, label: 'Sections' } })
    const classes = wrapper.get('a').classes()
    expect(classes).toContain('py-2')
    expect(classes.some((c) => /^p[tb]-/.test(c))).toBe(false)
  })
})

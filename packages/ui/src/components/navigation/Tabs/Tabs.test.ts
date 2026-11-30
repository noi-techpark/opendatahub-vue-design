// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Tabs from './Tabs.vue'

const tabs = [
  { value: 'datasets', label: 'Datasets', count: 47 },
  { value: 'views', label: 'Configured views', count: 3 },
]

describe('Tabs', () => {
  it('exposes a tablist with the selected tab and its panel', () => {
    const wrapper = mount(Tabs, {
      props: { tabs, label: 'Bookmarks', modelValue: 'views' },
      slots: { datasets: '<p>Datasets panel</p>', views: '<p>Views panel</p>' },
    })
    expect(wrapper.get('[role="tablist"]').attributes('aria-label')).toBe('Bookmarks')
    const selected = wrapper.findAll('[role="tab"]').filter((t) => t.attributes('aria-selected') === 'true')
    expect(selected).toHaveLength(1)
    expect(selected[0]!.text()).toContain('Configured views')
    expect(wrapper.text()).toContain('Views panel')
    expect(wrapper.text()).not.toContain('Datasets panel')
  })

  it('keeps the active panel focusable and draws a focus ring on it', () => {
    const wrapper = mount(Tabs, {
      props: { tabs, label: 'Bookmarks', modelValue: 'datasets' },
      slots: { datasets: '<p>Datasets panel</p>' },
    })
    const panel = wrapper.get('[role="tabpanel"]')
    expect(panel.attributes('tabindex')).toBe('0')
    expect(panel.classes()).toContain('focus-visible:outline-focus')
    expect(panel.classes()).not.toContain('focus-visible:outline-none')
  })

  it('shows the count next to the label', () => {
    const wrapper = mount(Tabs, { props: { tabs, label: 'Bookmarks', modelValue: 'datasets' } })
    expect(wrapper.findAll('[role="tab"]')[0]!.text()).toBe('Datasets 47')
  })

  it('pads the label equally above and below, so the underline does not push it off centre', () => {
    const wrapper = mount(Tabs, {
      props: { tabs, label: 'Bookmarks', modelValue: 'datasets' },
      slots: { datasets: '<p>A</p>', views: '<p>B</p>' },
    })
    const classes = wrapper.get('[role="tab"]').classes()
    expect(classes).toContain('py-2')
    expect(classes.some((c) => /^p[tb]-/.test(c))).toBe(false)
  })

  // `overflow-x-auto` alone makes the vertical axis scrollable too: any pixel a child sticks out
  // under the strip (the old `-mb-px` underline) became a vertical scrollbar thumb.
  describe('scrolling strip', () => {
    const mounted = () =>
      mount(Tabs, { props: { tabs, label: 'Bookmarks', modelValue: 'datasets' }, slots: { datasets: '<p>A</p>' } })

    it('never scrolls vertically and draws no native scrollbar', () => {
      const classes = mounted().get('[role="tablist"]').classes()
      expect(classes).toContain('overflow-x-auto')
      expect(classes).toContain('overflow-y-hidden')
      expect(classes).toContain('[scrollbar-width:none]')
      expect(classes).toContain('[&::-webkit-scrollbar]:hidden')
    })

    it('keeps every tab inside the strip: no negative margin, no outer border', () => {
      const wrapper = mounted()
      expect(wrapper.get('[role="tablist"]').classes()).not.toContain('border-b')
      for (const tab of wrapper.findAll('[role="tab"]')) {
        expect(tab.classes().some((c) => c.startsWith('-m'))).toBe(false)
      }
    })

    it('draws its focus ring inside the tab, where the strip cannot clip it', () => {
      const classes = mounted().get('[role="tab"]').classes()
      expect(classes).toContain('focus-visible:-outline-offset-2')
      expect(classes).not.toContain('focus-visible:outline-offset-2')
    })

    it('says that it fits while nothing overflows', () => {
      expect(mounted().get('[role="tablist"]').attributes('data-overflow')).toBe('none')
    })
  })
})

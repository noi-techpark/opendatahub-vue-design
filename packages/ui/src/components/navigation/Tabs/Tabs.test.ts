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
})

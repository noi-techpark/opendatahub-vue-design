// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import FilterLayout from './FilterLayout.vue'

function mockDesktop() {
  vi.stubGlobal(
    'matchMedia',
    (query: string) => ({ matches: true, media: query, addEventListener: () => {}, removeEventListener: () => {} }),
  )
}

const slots = { filters: '<p>Filter controls</p>', default: '<p>Results</p>' }

describe('FilterLayout sidebar options', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('keeps the 300px sidebar by default', () => {
    mockDesktop()
    expect(mount(FilterLayout, { slots }).get('aside').classes()).toContain('w-[300px]')
  })

  it('compact narrows the sidebar to 220px', () => {
    mockDesktop()
    expect(mount(FilterLayout, { props: { compact: true }, slots }).get('aside').classes()).toContain('w-[220px]')
  })

  it('filtersHidden drops the desktop sidebar and keeps the content', () => {
    mockDesktop()
    const wrapper = mount(FilterLayout, { props: { filtersHidden: true }, slots })
    expect(wrapper.find('aside').exists()).toBe(false)
    expect(wrapper.text()).toContain('Results')
  })
})

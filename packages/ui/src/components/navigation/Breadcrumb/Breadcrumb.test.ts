// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Breadcrumb from './Breadcrumb.vue'

const items = [
  { label: 'Datasets', href: '/datasets' },
  { label: 'Categories', href: '/categories' },
  { label: 'Parking' },
]

describe('Breadcrumb', () => {
  it('is a labelled navigation with the ancestors as links', () => {
    const wrapper = mount(Breadcrumb, { props: { items } })
    expect(wrapper.get('nav').attributes('aria-label')).toBe('Breadcrumb')
    const links = wrapper.findAll('ol a')
    expect(links.map((a) => a.attributes('href'))).toEqual(['/datasets', '/categories'])
  })

  it('marks the last item as the current page and does not link it', () => {
    const wrapper = mount(Breadcrumb, { props: { items } })
    const current = wrapper.get('[aria-current="page"]')
    expect(current.text()).toBe('Parking')
    expect(current.element.tagName).toBe('SPAN')
  })

  it('never links the last item even when it carries an href', () => {
    const wrapper = mount(Breadcrumb, { props: { items: [{ label: 'A', href: '/a' }, { label: 'B', href: '/b' }] } })
    expect(wrapper.findAll('ol a')).toHaveLength(1)
  })

  it('hides separators from assistive technology', () => {
    const wrapper = mount(Breadcrumb, { props: { items } })
    const separators = wrapper.findAll('[aria-hidden="true"]')
    expect(separators).toHaveLength(2)
  })

  it('draws a labelled back button only when asked', () => {
    expect(mount(Breadcrumb, { props: { items } }).find('nav > a').exists()).toBe(false)
    const wrapper = mount(Breadcrumb, { props: { items, backHref: '/categories', backLabel: 'Back to categories' } })
    const back = wrapper.get('nav > a')
    expect(back.attributes('href')).toBe('/categories')
    expect(back.attributes('aria-label')).toBe('Back to categories')
  })
})

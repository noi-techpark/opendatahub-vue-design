// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AppHeader from '../../navigation/AppHeader/AppHeader.vue'
import StickyToolbar from './StickyToolbar.vue'

const layer = (classes: string[]) => Number(classes.find((name) => /^z-\d+$/.test(name))?.slice(2))

describe('StickyToolbar', () => {
  it('is a toolbar named by its label', () => {
    const wrapper = mount(StickyToolbar, { props: { label: 'Edit dashboard' }, slots: { default: '<button>Add</button>' } })
    expect(wrapper.attributes('role')).toBe('toolbar')
    expect(wrapper.attributes('aria-label')).toBe('Edit dashboard')
    expect(wrapper.text()).toBe('Add')
  })

  it('sticks to the lower edge of the header, which the token sizes', () => {
    const wrapper = mount(StickyToolbar, { props: { label: 'Edit' } })
    expect(wrapper.classes()).toContain('sticky')
    expect(wrapper.classes()).toContain('top-[var(--odh-header-height,65px)]')
  })

  it('sits under the header in the stack, so it never covers it', () => {
    const header = mount(AppHeader, { props: { productName: 'Open Data Hub' } })
    const toolbar = mount(StickyToolbar, { props: { label: 'Edit' } })
    expect(layer(toolbar.classes())).toBeLessThan(layer(header.get('header').classes()))
  })

  it('puts the actions at the end and the status on a row of its own', () => {
    const wrapper = mount(StickyToolbar, {
      props: { label: 'Edit' },
      slots: { actions: '<button>Save</button>', status: 'Nothing changed yet.' },
    })
    expect(wrapper.get('span').classes()).toContain('ml-auto')
    expect(wrapper.get('span').text()).toBe('Save')
    expect(wrapper.get('p').classes()).toContain('basis-full')
    expect(wrapper.get('p').text()).toBe('Nothing changed yet.')
  })

  it('draws no empty actions or status row', () => {
    const wrapper = mount(StickyToolbar, { props: { label: 'Edit' }, slots: { default: '<button>Add</button>' } })
    expect(wrapper.find('span').exists()).toBe(false)
    expect(wrapper.find('p').exists()).toBe(false)
  })
})

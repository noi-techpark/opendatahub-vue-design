// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Button from './Button.vue'

describe('Button', () => {
  it('renders an anchor when given an href', () => {
    const wrapper = mount(Button, { props: { href: '/datasets' }, slots: { default: 'Go' } })
    expect(wrapper.element.tagName).toBe('A')
    expect(wrapper.attributes('href')).toBe('/datasets')
  })

  it('renders a button of type button by default', () => {
    const wrapper = mount(Button, { slots: { default: 'Go' } })
    expect(wrapper.element.tagName).toBe('BUTTON')
    expect(wrapper.attributes('type')).toBe('button')
  })

  it('disables the control when disabled', () => {
    const wrapper = mount(Button, { props: { disabled: true } })
    expect(wrapper.attributes('disabled')).toBeDefined()
  })

  it('disables the control and sets aria-busy while loading', () => {
    const wrapper = mount(Button, { props: { loading: true } })
    expect(wrapper.attributes('disabled')).toBeDefined()
    expect(wrapper.attributes('aria-busy')).toBe('true')
  })

  it('falls back to a disabled button instead of an anchor when loading with an href', () => {
    const wrapper = mount(Button, { props: { href: '/x', loading: true } })
    expect(wrapper.element.tagName).toBe('BUTTON')
    expect(wrapper.attributes('disabled')).toBeDefined()
  })

  it('matches the height of a text input and a select at each size', () => {
    expect(mount(Button).classes()).toContain('h-10')
    expect(mount(Button, { props: { size: 'lg' } }).classes()).toContain('h-[46px]')
  })

  it('draws an href without an underline, except as a link, so a host that underlines anchors keeps its look', () => {
    expect(mount(Button, { props: { href: '/datasets', variant: 'ghost' } }).classes()).toContain('no-underline')
    expect(mount(Button, { props: { href: '/datasets', variant: 'link' } }).classes()).not.toContain('no-underline')
  })
})

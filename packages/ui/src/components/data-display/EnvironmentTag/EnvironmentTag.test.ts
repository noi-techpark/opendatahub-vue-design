// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import EnvironmentTag from './EnvironmentTag.vue'

describe('EnvironmentTag', () => {
  it('shows the text it is given, as given', () => {
    const wrapper = mount(EnvironmentTag, { slots: { default: 'LOCAL' } })
    expect(wrapper.text()).toBe('LOCAL')
  })

  it('is the solid environment tag', () => {
    const classes = mount(EnvironmentTag, { slots: { default: 'TESTING' } }).classes()
    expect(classes).toEqual(expect.arrayContaining(['bg-environment', 'text-environment-on', 'rounded-control', 'ml-1', 'px-3', 'py-1', 'text-sm']))
  })

  it('reads a hidden label before the name when given one', () => {
    const wrapper = mount(EnvironmentTag, { props: { label: 'Environment' }, slots: { default: 'LOCAL' } })
    expect(wrapper.get('.sr-only').text()).toBe('Environment:')
    expect(wrapper.text()).toContain('LOCAL')
  })

  it('has no hidden label without one', () => {
    expect(mount(EnvironmentTag, { slots: { default: 'LOCAL' } }).find('.sr-only').exists()).toBe(false)
  })
})

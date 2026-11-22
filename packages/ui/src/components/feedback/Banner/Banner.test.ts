// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Banner from './Banner.vue'

describe('Banner', () => {
  it('is a status message with the text', () => {
    const wrapper = mount(Banner, { slots: { default: 'Available on request' } })
    expect(wrapper.attributes('role')).toBe('status')
    expect(wrapper.text()).toContain('Available on request')
  })

  it('draws the action only when given one', () => {
    expect(mount(Banner, { slots: { default: 'x' } }).find('button').exists()).toBe(false)
    expect(mount(Banner, { slots: { default: 'x', action: '<button>Go</button>' } }).find('button').exists()).toBe(true)
  })
})

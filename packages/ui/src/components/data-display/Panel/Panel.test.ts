// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Panel from './Panel.vue'

describe('Panel', () => {
  it('titles the section with a heading of the requested level', () => {
    const wrapper = mount(Panel, { props: { title: 'Summary', headingLevel: 3 }, slots: { default: 'x' } })
    expect(wrapper.get('h3').text()).toBe('Summary')
  })

  it('has no heading without a title', () => {
    const wrapper = mount(Panel, { slots: { default: 'x' } })
    expect(wrapper.find('h2').exists()).toBe(false)
  })
})

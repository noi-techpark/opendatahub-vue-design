// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import CallToAction from './CallToAction.vue'

describe('CallToAction', () => {
  it('CallToAction places the actions slot', () => {
    const wrapper = mount(CallToAction, { props: { title: 'Start' }, slots: { actions: '<button>Go</button>' } })
    expect(wrapper.get('h2').text()).toBe('Start')
    expect(wrapper.get('button').text()).toBe('Go')
  })
})

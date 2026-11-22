// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import StatusIndicator from './StatusIndicator.vue'

describe('StatusIndicator', () => {
  it('draws a dot with the label', () => {
    const wrapper = mount(StatusIndicator, { props: { tone: 'success' }, slots: { default: 'Rule met · 0 errors' } })
    expect(wrapper.text()).toBe('Rule met · 0 errors')
    expect(wrapper.get('[aria-hidden="true"]').classes()).toContain('rounded-full')
  })

  it('draws a dash for no rule and says why to assistive tech', () => {
    const wrapper = mount(StatusIndicator, { props: { tone: 'none', noneLabel: 'No rule applies' } })
    expect(wrapper.get('[aria-hidden="true"]').text()).toBe('—')
    expect(wrapper.get('.sr-only').text()).toBe('No rule applies')
  })

  it('colours the label only when strong', () => {
    const plain = mount(StatusIndicator, { props: { tone: 'danger' }, slots: { default: 'Rule not met' } })
    const strong = mount(StatusIndicator, { props: { tone: 'danger', strong: true }, slots: { default: 'Rule not met' } })
    expect(plain.html()).not.toContain('text-danger')
    expect(strong.html()).toContain('text-danger')
  })
})

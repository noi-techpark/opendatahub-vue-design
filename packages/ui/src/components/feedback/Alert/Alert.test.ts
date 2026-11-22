// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Alert from './Alert.vue'

describe('Alert', () => {
  it('announces errors assertively and the rest politely', () => {
    expect(mount(Alert, { props: { tone: 'danger' } }).attributes('role')).toBe('alert')
    expect(mount(Alert).attributes('role')).toBe('status')
    expect(mount(Alert, { props: { tone: 'success' } }).attributes('role')).toBe('status')
  })

  it('renders title and content and hides the icon from assistive tech', () => {
    const wrapper = mount(Alert, { props: { title: 'Sign-in failed' }, slots: { default: 'Check your password.' } })
    expect(wrapper.text()).toContain('Sign-in failed')
    expect(wrapper.text()).toContain('Check your password.')
    expect(wrapper.get('svg').attributes('aria-hidden')).toBe('true')
  })
})

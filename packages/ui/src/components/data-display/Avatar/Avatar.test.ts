// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Avatar from './Avatar.vue'

describe('Avatar', () => {
  it('is hidden from assistive tech by default', () => {
    const wrapper = mount(Avatar, { props: { initials: 'AB' } })
    expect(wrapper.attributes('aria-hidden')).toBe('true')
    expect(wrapper.attributes('role')).toBeUndefined()
    expect(wrapper.text()).toBe('AB')
  })

  it('becomes an image with a name when labelled', () => {
    const wrapper = mount(Avatar, { props: { initials: 'ODH', label: 'Open Data Hub team', tone: 'dark' } })
    expect(wrapper.attributes('role')).toBe('img')
    expect(wrapper.attributes('aria-label')).toBe('Open Data Hub team')
    expect(wrapper.attributes('aria-hidden')).toBeUndefined()
    expect(wrapper.classes()).toContain('bg-ink')
  })

  it('sets the default tone in the strong accent, which reaches 4.5:1 on the tinted fill where the plain accent reaches 4.49:1', () => {
    const wrapper = mount(Avatar, { props: { initials: 'AB' } })
    expect(wrapper.classes()).toContain('bg-success-soft')
    expect(wrapper.classes()).toContain('text-accent-strong')
    expect(wrapper.classes()).not.toContain('text-accent')
  })
})

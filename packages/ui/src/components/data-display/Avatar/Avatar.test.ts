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
})

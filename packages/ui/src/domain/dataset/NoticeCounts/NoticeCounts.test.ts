// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import NoticeCounts from './NoticeCounts.vue'

describe('NoticeCounts', () => {
  it('speaks the full counts and draws the short ones', () => {
    const wrapper = mount(NoticeCounts, { props: { errors: 0, warnings: 1, info: 2 } })
    expect(wrapper.findAll('.sr-only').map((n) => n.text())).toEqual(['0 errors', '1 warnings', '2 info notices'])
    expect(wrapper.text()).toContain('1 W')
  })

  it('colours a count only when it is above zero', () => {
    const wrapper = mount(NoticeCounts, { props: { errors: 2, warnings: 0, info: 0 } })
    const pills = wrapper.findAll('span.inline-flex.h-6')
    expect(pills[0]!.classes()).toContain('text-danger')
    expect(pills[1]!.classes()).not.toContain('text-warning')
  })
})

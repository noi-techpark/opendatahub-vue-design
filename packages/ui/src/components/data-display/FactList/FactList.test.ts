// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import FactList from './FactList.vue'

const items = [
  { label: 'Time coverage', value: 'from 2014 · ongoing', strong: true, note: 'Register to query 1.000 days.' },
  { label: 'Licence', value: 'CC0' },
]

describe('FactList', () => {
  it('pairs each label with its value in a description list', () => {
    const wrapper = mount(FactList, { props: { items } })
    expect(wrapper.findAll('dt').map((n) => n.text())).toEqual(['Time coverage', 'Licence'])
    expect(wrapper.findAll('dd')[1]!.text()).toBe('CC0')
  })

  it('draws the note under the value', () => {
    const wrapper = mount(FactList, { props: { items } })
    expect(wrapper.findAll('dd')[0]!.text()).toContain('Register to query 1.000 days.')
  })

  it('lets the host draw a value', () => {
    const wrapper = mount(FactList, { props: { items }, slots: { value: '<b data-test="v">custom</b>' } })
    expect(wrapper.findAll('[data-test="v"]')).toHaveLength(2)
  })
})

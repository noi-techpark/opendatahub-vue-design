// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import StatGrid from './StatGrid.vue'

describe('StatGrid', () => {
  it('lists the label before the figure for assistive tech', () => {
    const wrapper = mount(StatGrid, { props: { items: [{ value: '1.2M', label: 'Records' }, { value: '14', label: 'Fields' }] } })
    const first = wrapper.get('div')
    expect(first.element.children[0]!.tagName).toBe('DT')
    expect(first.get('dd').text()).toBe('1.2M')
    expect(wrapper.findAll('dt')).toHaveLength(2)
  })
})

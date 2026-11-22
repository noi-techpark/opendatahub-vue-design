// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ActionList from './ActionList.vue'

const items = [
  { title: 'Explore datasets', description: 'No token needed.', href: '/datasets' },
  { title: 'Bookmark what you use' },
]

describe('ActionList', () => {
  it('renders links for items with an href and buttons otherwise', () => {
    const wrapper = mount(ActionList, { props: { items } })
    expect(wrapper.get('a').attributes('href')).toBe('/datasets')
    expect(wrapper.get('button').attributes('type')).toBe('button')
  })

  it('emits the clicked item', async () => {
    const wrapper = mount(ActionList, { props: { items } })
    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('select')?.[0]).toEqual([items[1]])
  })
})

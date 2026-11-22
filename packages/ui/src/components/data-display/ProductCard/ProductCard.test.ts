// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ProductCard from './ProductCard.vue'

describe('ProductCard', () => {
  it('ProductCard links the title and shows the rating and usage', () => {
    const wrapper = mount(ProductCard, { props: { title: 'Parking App', href: '/x', rating: '4.5 (36 reviews)', usage: '2.150 users', mediaLabel: 'Web component' } })
    expect(wrapper.get('a').text()).toBe('Parking App')
    expect(wrapper.text()).toContain('4.5 (36 reviews)')
    expect(wrapper.text()).toContain('Web component')
  })
})

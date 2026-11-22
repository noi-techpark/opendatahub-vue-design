// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import CategoryCard from './CategoryCard.vue'
import CategoryTile from '../CategoryTile/CategoryTile.vue'

describe('CategoryCard', () => {
  const props = {
    title: 'Parking',
    href: '/categories/parking',
    dataspace: 'Mobility',
    countLabel: '4 datasets',
    examples: [{ label: 'Park and ride sites', alsoIn: 'Public transport' }, { label: 'On-street parking sensors' }],
  }

  it('makes the title the one link of the card', () => {
    const wrapper = mount(CategoryCard, { props })
    const links = wrapper.findAll('a')
    expect(links).toHaveLength(1)
    expect(links[0]!.attributes('href')).toBe('/categories/parking')
    expect(links[0]!.text()).toBe('Parking')
  })

  it('names the other category of a dataset that sits in two', () => {
    const wrapper = mount(CategoryCard, { props })
    expect(wrapper.text()).toContain('Also in Public transport')
    expect(wrapper.findAll('li')).toHaveLength(2)
  })

  it('shows the dataspace and the count', () => {
    const wrapper = mount(CategoryCard, { props })
    expect(wrapper.text()).toContain('Mobility')
    expect(wrapper.text()).toContain('4 datasets')
  })

  it('renders without examples', () => {
    const wrapper = mount(CategoryCard, { props: { ...props, examples: [] } })
    expect(wrapper.find('ul').exists()).toBe(false)
  })
})

describe('CategoryTile', () => {
  it('abbreviates the title in the badge unless told otherwise', () => {
    expect(mount(CategoryTile, { props: { title: 'Mobility', href: '/x' } }).text()).toContain('Mo')
    expect(mount(CategoryTile, { props: { title: 'Mobility', href: '/x', abbreviation: 'Mb' } }).text()).toContain('Mb')
  })

  it('links the title and shows the count', () => {
    const wrapper = mount(CategoryTile, { props: { title: 'Mobility', href: '/datasets?category=mobility', countLabel: '98 datasets' } })
    expect(wrapper.get('a').attributes('href')).toBe('/datasets?category=mobility')
    expect(wrapper.text()).toContain('98 datasets')
  })
})

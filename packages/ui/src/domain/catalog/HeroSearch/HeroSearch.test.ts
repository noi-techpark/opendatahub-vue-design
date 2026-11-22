// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import HeroSearch from './HeroSearch.vue'

const props = {
  title: 'Real data.\nReady to use.',
  topics: [
    { label: 'Parking occupancy', href: '/datasets?q=parking' },
    { label: 'Events', href: '/datasets?q=events' },
  ],
}

describe('HeroSearch', () => {
  it('is a search landmark with a labelled input', () => {
    const wrapper = mount(HeroSearch, { props })
    expect(wrapper.get('form').attributes('role')).toBe('search')
    const input = wrapper.get('input')
    expect(wrapper.get(`label[for="${input.attributes('id')}"]`).text()).toBe('Search')
  })

  it('updates the query model and emits submit with it', async () => {
    const wrapper = mount(HeroSearch, { props })
    await wrapper.get('input').setValue('parking')
    expect(wrapper.emitted('update:query')).toEqual([['parking']])
    await wrapper.get('form').trigger('submit')
    expect(wrapper.emitted('submit')).toEqual([['parking']])
  })

  it('lists the trending topics as links', () => {
    const wrapper = mount(HeroSearch, { props })
    const links = wrapper.findAll('ul a')
    expect(links.map((a) => a.text())).toEqual(['Parking occupancy', 'Events'])
    expect(links[0]!.attributes('href')).toBe('/datasets?q=parking')
  })

  it('omits the topics block when there are none', () => {
    const wrapper = mount(HeroSearch, { props: { title: 'x' } })
    expect(wrapper.find('ul').exists()).toBe(false)
  })

  it('keeps the line break of the title', () => {
    const wrapper = mount(HeroSearch, { props })
    expect(wrapper.get('h1').text()).toContain('Real data.\nReady to use.')
  })
})

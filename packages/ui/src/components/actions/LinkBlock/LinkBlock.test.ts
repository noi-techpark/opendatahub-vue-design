// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import LinkBlock from './LinkBlock.vue'

const href = 'https://databrowser.opendatahub.com/dataset/table/tourism/Accommodation'

describe('LinkBlock', () => {
  it('is one link named by its label', () => {
    const wrapper = mount(LinkBlock, { props: { label: 'Hotels', href } })
    const links = wrapper.findAll('a')
    expect(links).toHaveLength(1)
    expect(links[0]!.attributes('href')).toBe(href)
    expect(links[0]!.text()).toBe('Hotels')
  })

  it('shows the description and the note only when given, and no placeholder in their place', () => {
    const bare = mount(LinkBlock, { props: { label: 'Hotels', href } })
    expect(bare.findAll('p')).toHaveLength(0)
    const full = mount(LinkBlock, { props: { label: 'Hotels', href, description: 'Stays in Merano', note: 'tourism/Accommodation' } })
    expect(full.findAll('p').map((p) => p.text())).toEqual(['Stays in Merano', 'tourism/Accommodation'])
  })

  it('draws no border of its own, because the widget frame has one', () => {
    const wrapper = mount(LinkBlock, { props: { label: 'Hotels', href } })
    expect(wrapper.classes().filter((name) => name.startsWith('border'))).toEqual([])
    expect(wrapper.classes()).toContain('p-4')
  })

  it('draws the external arrow and opens a new tab unless the destination is internal', () => {
    const external = mount(LinkBlock, { props: { label: 'Hotels', href } })
    expect(external.find('svg').exists()).toBe(true)
    expect(external.get('a').attributes('target')).toBe('_blank')
    expect(external.get('a').attributes('rel')).toBe('noopener noreferrer')
    const internal = mount(LinkBlock, { props: { label: 'Hotels', href, external: false } })
    expect(internal.find('svg').exists()).toBe(false)
    expect(internal.get('a').attributes('target')).toBeUndefined()
  })

  it('has a disabled button, and no link, without an address', () => {
    const wrapper = mount(LinkBlock, { props: { label: 'Hotels' } })
    expect(wrapper.find('a').exists()).toBe(false)
    expect(wrapper.get('button').attributes('disabled')).toBeDefined()
  })
})

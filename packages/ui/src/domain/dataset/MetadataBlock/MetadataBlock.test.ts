// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import MetadataBlock from './MetadataBlock.vue'

const sections = [
  { id: 'endpoints', title: 'Endpoints and formats' },
  { id: 'keywords', title: 'Keywords', count: 6 },
]
const slots = { endpoints: '<p>application/json</p>', keywords: '<p>parking</p>' }

describe('MetadataBlock', () => {
  it('opens the sections listed in defaultOpen only', () => {
    const wrapper = mount(MetadataBlock, { props: { sections, defaultOpen: ['endpoints'] }, slots })
    const triggers = wrapper.findAll('button')
    expect(triggers[0]!.attributes('aria-expanded')).toBe('true')
    expect(triggers[1]!.attributes('aria-expanded')).toBe('false')
    expect(wrapper.text()).toContain('application/json')
    expect(wrapper.text()).not.toContain('parking')
  })

  it('toggles a section on click and keeps the others as they are', async () => {
    const wrapper = mount(MetadataBlock, { props: { sections, defaultOpen: ['endpoints'] }, slots })
    await wrapper.findAll('button')[1]!.trigger('click')
    expect(wrapper.findAll('button')[1]!.attributes('aria-expanded')).toBe('true')
    expect(wrapper.findAll('button')[0]!.attributes('aria-expanded')).toBe('true')
  })

  it('shows the count after the title', () => {
    const wrapper = mount(MetadataBlock, { props: { sections }, slots })
    expect(wrapper.findAll('button')[1]!.text()).toContain('Keywords')
    expect(wrapper.findAll('button')[1]!.text()).toContain('6')
  })
})

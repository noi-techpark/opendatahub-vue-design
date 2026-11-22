// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import DatasetCard from './DatasetCard.vue'

const props = { title: 'Parking', href: '/datasets/parking', category: 'Mobility' }

describe('DatasetCard, preview and match', () => {
  it('keeps the Preview button un-pressed by default', () => {
    const button = mount(DatasetCard, { props }).get('button:not([aria-label])')
    expect(button.text()).toBe('Preview')
    expect(button.attributes('aria-pressed')).toBeUndefined()
  })

  it('shows "Previewing" on a pressed button and a thicker border', () => {
    const wrapper = mount(DatasetCard, { props: { ...props, previewing: true } })
    const button = wrapper.get('button:not([aria-label])')
    expect(button.text()).toBe('Previewing')
    expect(button.attributes('aria-pressed')).toBe('true')
    expect(wrapper.get('article').classes()).toContain('border-2')
  })

  it('still emits preview while previewing', async () => {
    const wrapper = mount(DatasetCard, { props: { ...props, previewing: true } })
    await wrapper.get('button:not([aria-label])').trigger('click')
    expect(wrapper.emitted('preview')).toHaveLength(1)
  })

  it('names the part that matched the search', () => {
    const wrapper = mount(DatasetCard, { props: { ...props, matchIn: 'GTFS Schedule' } })
    expect(wrapper.text()).toContain('Match in: GTFS Schedule')
    expect(mount(DatasetCard, { props }).text()).not.toContain('Match in')
  })
})

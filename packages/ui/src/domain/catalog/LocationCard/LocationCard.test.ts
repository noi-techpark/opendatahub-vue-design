// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import LocationCard from './LocationCard.vue'

describe('LocationCard', () => {
  it('LocationCard links the dataset it comes from', () => {
    const wrapper = mount(LocationCard, { props: { title: 'P1', initial: 'P', meta: 'Bolzano · 540 spaces', source: 'Parking real-time availability', sourceHref: '/datasets/parking' } })
    expect(wrapper.get('a').attributes('href')).toBe('/datasets/parking')
    expect(wrapper.text()).toContain('From')
  })
})

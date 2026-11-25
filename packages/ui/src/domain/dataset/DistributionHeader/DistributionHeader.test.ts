// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import DistributionHeader from './DistributionHeader.vue'

const props = {
  title: 'Stations and occupancy',
  datasetTitle: 'Parking real-time availability',
  datasetHref: '/datasets/parking',
  siblingsLabel: '3 distributions in this dataset',
  siblings: [{ label: 'Occupancy history', href: '/h' }],
  tabs: [
    { label: 'Overview', href: '/o', current: true },
    { label: 'Schema', href: '/s' },
  ],
}

describe('DistributionHeader', () => {
  it('titles the page and links back to the dataset', () => {
    const wrapper = mount(DistributionHeader, { props })
    expect(wrapper.get('h1').text()).toBe('Stations and occupancy')
    expect(wrapper.get('a[href="/datasets/parking"]').text()).toContain('Parking real-time availability')
  })

  it('offers the switcher to the other distributions', () => {
    const wrapper = mount(DistributionHeader, { props })
    expect(wrapper.text()).toContain('3 distributions in this dataset')
  })

  it('renders the tabs as a navigation with the current one marked', () => {
    const wrapper = mount(DistributionHeader, { props })
    const nav = wrapper.get('nav')
    expect(nav.attributes('aria-label')).toBe('Distribution sections')
    expect(nav.get('a[aria-current="page"]').text()).toBe('Overview')
  })

  it('draws the note under the actions when it is given', () => {
    const wrapper = mount(DistributionHeader, {
      props: { ...props, actionsNote: 'Actions apply to this distribution only' },
      slots: { actions: '<button>Try the API</button>' },
    })
    expect(wrapper.text()).toContain('Actions apply to this distribution only')
  })

  it('draws no note without actions', () => {
    const wrapper = mount(DistributionHeader, { props })
    expect(wrapper.text()).not.toContain('Actions apply')
  })
})

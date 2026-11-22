// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import DatasetHeader from './DatasetHeader.vue'

describe('DatasetHeader', () => {
  it('has one level-one heading and the description', () => {
    const wrapper = mount(DatasetHeader, { props: { title: 'Traffic counters', description: 'Vehicle counts.' } })
    expect(wrapper.findAll('h1')).toHaveLength(1)
    expect(wrapper.text()).toContain('Vehicle counts.')
  })

  it('renders the slots it is given and nothing else', () => {
    const bare = mount(DatasetHeader, { props: { title: 'T' } })
    expect(bare.text()).toBe('T')
    const full = mount(DatasetHeader, {
      props: { title: 'T' },
      slots: { breadcrumb: 'Datasets', badges: 'Open', actions: '<button>Bookmark</button>', default: '<p>Updated</p>' },
    })
    expect(full.text()).toContain('Datasets')
    expect(full.text()).toContain('Open')
    expect(full.text()).toContain('Bookmark')
    expect(full.text()).toContain('Updated')
  })
})

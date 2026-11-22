// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import FeatureList from './FeatureList.vue'

describe('FeatureList', () => {
  it('FeatureList renders one item per entry', () => {
    const wrapper = mount(FeatureList, { props: { items: [{ title: 'A', description: 'a' }, { title: 'B', description: 'b' }] } })
    expect(wrapper.findAll('li')).toHaveLength(2)
    expect(wrapper.findAll('h3').map((h) => h.text())).toEqual(['A', 'B'])
  })
})

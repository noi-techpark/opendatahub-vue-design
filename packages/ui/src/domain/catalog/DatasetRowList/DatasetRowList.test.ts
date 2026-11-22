// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import DatasetRowList from './DatasetRowList.vue'

describe('DatasetRowList', () => {
  it('DatasetRowList pluralises the distributions and shows "Also in"', () => {
    const wrapper = mount(DatasetRowList, {
      props: {
        label: 'Datasets',
        items: [
          { id: '1', title: 'One', href: '/1', distributionCount: 1, alsoIn: 'Public transport' },
          { id: '2', title: 'Two', href: '/2', distributionCount: 3, formats: ['Content', 'Archive'] },
        ],
      },
    })
    expect(wrapper.text()).toContain('1 distribution')
    expect(wrapper.text()).toContain('3 distributions')
    expect(wrapper.text()).toContain('Content · Archive')
    expect(wrapper.text()).toContain('Also in Public transport')
    expect(wrapper.findAll('h3 a').map((a) => a.attributes('href'))).toEqual(['/1', '/2'])
  })
})

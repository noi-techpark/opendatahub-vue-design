// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SummaryList from './SummaryList.vue'

describe('SummaryList', () => {
  const items = [
    { label: 'Subject', value: 'Dataset access' },
    { label: 'Status' },
  ]

  it('pairs each label with its value in a description list', () => {
    const wrapper = mount(SummaryList, { props: { items } })
    expect(wrapper.findAll('dt').map((dt) => dt.text())).toEqual(['Subject', 'Status'])
    expect(wrapper.findAll('dd')[0]!.text()).toBe('Dataset access')
  })

  it('lets the value slot replace the text', () => {
    const wrapper = mount(SummaryList, {
      props: { items },
      slots: { value: '<template #value="{ item }"><b>{{ item.label }}!</b></template>' },
    })
    expect(wrapper.findAll('dd')[1]!.text()).toBe('Status!')
  })
})

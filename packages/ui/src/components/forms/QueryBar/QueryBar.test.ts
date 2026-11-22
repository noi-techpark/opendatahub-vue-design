// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import QueryBar from './QueryBar.vue'

const props = {
  fields: [{ value: 'sorigin', label: 'sorigin' }],
  operators: [{ value: 'equals', label: 'equals' }],
}

describe('QueryBar', () => {
  it('runs the query on submit', async () => {
    const wrapper = mount(QueryBar, { props })
    await wrapper.get('form').trigger('submit')
    expect(wrapper.emitted('run')).toHaveLength(1)
  })

  it('emits export, save and add-condition from their buttons', async () => {
    const wrapper = mount(QueryBar, { props })
    const press = (text: string) => wrapper.findAll('button').find((b) => b.text().includes(text))!.trigger('click')
    await press('Export CSV')
    await press('Save this query')
    await press('+ Condition')
    expect(wrapper.emitted('export')).toHaveLength(1)
    expect(wrapper.emitted('save')).toHaveLength(1)
    expect(wrapper.emitted('add-condition')).toHaveLength(1)
  })

  it('updates the search model as the user types', async () => {
    const wrapper = mount(QueryBar, { props: { ...props, search: '', 'onUpdate:search': (v: string) => wrapper.setProps({ search: v }) } })
    await wrapper.get('input[placeholder]').setValue('bolzano')
    expect(wrapper.props('search')).toBe('bolzano')
  })

  it('takes the names of the unlabelled controls from props', () => {
    const wrapper = mount(QueryBar, {
      props: { ...props, searchLabel: 'Suche', fieldLabel: 'Feld', operatorLabel: 'Operator', valueLabel: 'Wert' },
    })
    const html = wrapper.html()
    for (const name of ['Suche', 'Feld', 'Wert']) expect(html).toContain(name)
    for (const name of ['>Search<', '>Field<', '>Value<']) expect(html).not.toContain(name)
  })

  it('names the controls in English by default', () => {
    const html = mount(QueryBar, { props }).html()
    for (const name of ['Search', 'Field', 'Operator', 'Value']) expect(html).toContain(name)
  })
})

// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SchemaTable from './SchemaTable.vue'

const fields = [
  { id: 'scode', name: 'scode', type: 'string', nullPercent: 0, distinct: 184 },
  { id: 'scoordinate', name: 'scoordinate', type: 'object', group: 'object' as const },
  { id: 'scoordinate.x', name: 'x', type: 'number?', parent: 'scoordinate', nullPercent: 2, distinct: 182 },
  { id: 'free', name: 'free', type: 'number', nullPercent: 0, distinct: 5, deprecated: true },
]

describe('SchemaTable', () => {
  it('shows completeness and the share of nulls', () => {
    const wrapper = mount(SchemaTable, { props: { fields } })
    expect(wrapper.text()).toContain('100%')
    expect(wrapper.text()).toContain('2% null')
  })

  it('folds the children of a group', async () => {
    const wrapper = mount(SchemaTable, { props: { fields } })
    const toggle = wrapper.get('button[aria-expanded]')
    expect(toggle.attributes('aria-expanded')).toBe('true')
    const before = wrapper.findAll('tbody tr').length
    await toggle.trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('false')
    expect(wrapper.findAll('tbody tr').length).toBe(before - 1)
  })

  it('hides deprecated fields unless asked', async () => {
    const wrapper = mount(SchemaTable, { props: { fields } })
    expect(wrapper.text()).not.toContain('free')
    await wrapper.setProps({ showDeprecated: true })
    expect(wrapper.text()).toContain('free')
  })

  it('sends a field to the inspector through the Inspect checkbox', async () => {
    const wrapper = mount(SchemaTable, {
      props: { fields, inspected: [], 'onUpdate:inspected': (v: string[]) => wrapper.setProps({ inspected: v }) },
    })
    const box = wrapper.get('input[aria-label="Inspect scode"]')
    await box.setValue(true)
    expect(wrapper.props('inspected')).toEqual(['scode'])
    await box.setValue(false)
    expect(wrapper.props('inspected')).toEqual([])
  })
})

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

  it('hides the Inspect column and its checkboxes on request', () => {
    const wrapper = mount(SchemaTable, { props: { fields, inspectable: false } })
    expect(wrapper.findAll('thead th')).toHaveLength(4)
    expect(wrapper.find('input[type="checkbox"]').exists()).toBe(false)
    expect(wrapper.get('tbody td[colspan]').attributes('colspan')).toBe('4')
  })

  describe('with a limit', () => {
    const many = Array.from({ length: 12 }, (_, i) => ({ id: `f${i}`, name: `f${i}`, type: 'string', nullPercent: 0, distinct: i }))

    it('shows the first rows and a button for the rest, with the total in its text', async () => {
      const wrapper = mount(SchemaTable, { props: { fields: many, limit: 5, showAllLabel: (n: number) => `Alle ${n} Felder` } })
      expect(wrapper.findAll('tbody tr')).toHaveLength(5)
      const button = wrapper.get('button[aria-expanded]')
      expect(button.text()).toBe('Alle 12 Felder')
      expect(button.attributes('aria-expanded')).toBe('false')
      await button.trigger('click')
      expect(wrapper.findAll('tbody tr')).toHaveLength(12)
      expect(wrapper.get('button[aria-expanded]').text()).toBe('Show fewer fields')
      await wrapper.get('button[aria-expanded]').trigger('click')
      expect(wrapper.findAll('tbody tr')).toHaveLength(5)
    })

    it('folds again when the fields change', async () => {
      const wrapper = mount(SchemaTable, { props: { fields: many, limit: 5 } })
      await wrapper.get('button[aria-expanded]').trigger('click')
      expect(wrapper.findAll('tbody tr')).toHaveLength(12)
      await wrapper.setProps({ fields: many.slice(0, 11) })
      expect(wrapper.findAll('tbody tr')).toHaveLength(5)
      expect(wrapper.get('button[aria-expanded]').attributes('aria-expanded')).toBe('false')
    })

    it('shows no button when every row fits', () => {
      const wrapper = mount(SchemaTable, { props: { fields: many, limit: 12 } })
      expect(wrapper.findAll('tbody tr')).toHaveLength(12)
      expect(wrapper.find('button').exists()).toBe(false)
    })

    it('does not count a deprecated row, which is not shown', () => {
      const wrapper = mount(SchemaTable, { props: { fields: [...fields, ...many], limit: 15 } })
      expect(wrapper.text()).not.toContain('Show all')
      expect(wrapper.findAll('tbody tr')).toHaveLength(15)
    })

    it('shows every row when no limit is set', () => {
      expect(mount(SchemaTable, { props: { fields: many } }).findAll('tbody tr')).toHaveLength(12)
    })
  })

  it('writes completeness without floating point noise', () => {
    const wrapper = mount(SchemaTable, { props: { fields: [{ id: 'a', name: 'a', type: 'string', nullPercent: 0.3, distinct: 1 }] } })
    expect(wrapper.text()).toContain('99.7%')
  })

  it('draws the field-help slot in the Field heading', () => {
    const wrapper = mount(SchemaTable, {
      props: { fields: [{ id: 'a', name: 'a', type: 'string', nullPercent: 0, distinct: 1 }] },
      slots: { 'field-help': '<button>?</button>' },
    })
    const heading = wrapper.findAll('th')[0]!
    expect(heading.text()).toContain('Field')
    expect(heading.find('button').exists()).toBe(true)
  })

  it('lets an unbreakable value wrap anywhere inside its cell', () => {
    const wrapper = mount(SchemaTable, { props: { fields } })
    expect(wrapper.get('table').classes()).toContain('[overflow-wrap:anywhere]')
  })
})

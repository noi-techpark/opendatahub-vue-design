// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import FieldInspector from './FieldInspector.vue'

const fields = [
  { id: 'sorigin', type: 'string', distinct: '2', nulls: '0', total: '184', values: [{ value: 'skidata', count: '118', percent: 64.1 }] },
  { id: 'mvalue', type: 'number', distinct: '541', nulls: '0', total: '1.2M', histogram: [1, 2, 3], histogramCaption: 'Distribution of numeric values' },
]

describe('FieldInspector', () => {
  // The add-field dropdown is the operating system's picker on touch screens.
  beforeEach(() => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('pointer: coarse'),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }))
  })
  afterEach(() => vi.unstubAllGlobals())

  it('shows only the selected fields', () => {
    const wrapper = mount(FieldInspector, { props: { fields, selected: ['sorigin'], defaultOpen: ['sorigin'] } })
    expect(wrapper.findAll('h3')).toHaveLength(1)
    expect(wrapper.text()).toContain('skidata')
    expect(wrapper.text()).not.toContain('mvalue Hidden')
  })

  it('shows counts and the most frequent values of an open field', () => {
    const wrapper = mount(FieldInspector, { props: { fields, selected: ['sorigin'], defaultOpen: ['sorigin'] } })
    expect(wrapper.text()).toContain('Distinct: 2')
    expect(wrapper.text()).toContain('64.1%')
  })

  it('draws a histogram for numeric fields', () => {
    const wrapper = mount(FieldInspector, { props: { fields, selected: ['mvalue'], defaultOpen: ['mvalue'] } })
    expect(wrapper.find('[role="img"]').attributes('aria-label')).toBe('Distribution of numeric values')
  })

  it('removes a field from the selection with its chip', async () => {
    const wrapper = mount(FieldInspector, {
      props: { fields, selected: ['sorigin', 'mvalue'], 'onUpdate:selected': (v: string[]) => wrapper.setProps({ selected: v }) },
    })
    await wrapper.get('button[aria-label="Remove filter: sorigin"]').trigger('click')
    expect(wrapper.props('selected')).toEqual(['mvalue'])
  })

  it('adds a field from the select', async () => {
    const wrapper = mount(FieldInspector, {
      props: { fields, selected: ['sorigin'], 'onUpdate:selected': (v: string[]) => wrapper.setProps({ selected: v }) },
    })
    await wrapper.get('select').setValue('mvalue')
    expect(wrapper.props('selected')).toEqual(['sorigin', 'mvalue'])
  })

  it('takes the name of the add-field dropdown from addFieldLabel', () => {
    const wrapper = mount(FieldInspector, { props: { fields, selected: ['sorigin'], addFieldLabel: 'Feld hinzufügen' } })
    expect(wrapper.get('select').attributes('id')).toBeTruthy()
    expect(wrapper.get('label').text()).toBe('Feld hinzufügen')
  })
})

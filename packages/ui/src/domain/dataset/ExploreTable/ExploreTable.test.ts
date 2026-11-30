// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ExploreTable from './ExploreTable.vue'

const columns = [
  { key: 'scode', label: 'scode', type: 'string', summary: '142 distinct', bars: [1, 2, 3] },
  { key: 'capacity', label: 'capacity', type: 'number', summary: '12 – 540', align: 'right' as const },
]
const rows = [
  { scode: '105', capacity: 540 },
  { scode: '112', capacity: 320 },
]

describe('ExploreTable', () => {
  it('shows the type and summary of each column in its header', () => {
    const wrapper = mount(ExploreTable, { props: { columns, rows, rowKey: 'scode', caption: 'Records' } })
    const heads = wrapper.findAll('th')
    expect(heads[0]!.text()).toContain('string')
    expect(heads[0]!.text()).toContain('142 distinct')
    expect(heads[1]!.text()).toContain('12 – 540')
  })

  it('draws a mini histogram only for columns that carry bars', () => {
    const wrapper = mount(ExploreTable, { props: { columns, rows, rowKey: 'scode', caption: 'Records' } })
    expect(wrapper.findAll('th')[0]!.findAll('span.rounded-t-inner')).toHaveLength(3)
    expect(wrapper.findAll('th')[1]!.findAll('span.rounded-t-inner')).toHaveLength(0)
  })

  it('keeps the first column in place while the table scrolls sideways', () => {
    const wrapper = mount(ExploreTable, { props: { columns, rows, rowKey: 'scode', caption: 'Records' } })
    expect(wrapper.get('thead th').classes()).toContain('sticky')
    expect(wrapper.get('tbody td').classes()).toContain('sticky')
    expect(wrapper.get('[role="region"]').classes()).toContain('overflow-x-auto')
  })

  it('names the table and renders one row per record', () => {
    const wrapper = mount(ExploreTable, { props: { columns, rows, rowKey: 'scode', caption: 'Records' } })
    expect(wrapper.get('caption').text()).toBe('Records')
    expect(wrapper.findAll('tbody tr')).toHaveLength(2)
  })

  it('renders the empty slot when there are no rows', () => {
    const wrapper = mount(ExploreTable, { props: { columns, rows: [], rowKey: 'scode', caption: 'Records' }, slots: { empty: 'No record matches' } })
    expect(wrapper.text()).toContain('No record matches')
  })

  it('lets an unbreakable value wrap anywhere inside its cell, so it cannot widen its column', () => {
    const wrapper = mount(ExploreTable, { props: { columns, rows: [{ scode: '0'.repeat(400), capacity: 1 }], rowKey: 'capacity', caption: 'Records' } })
    expect(wrapper.get('table').classes()).toContain('[overflow-wrap:anywhere]')
  })
})

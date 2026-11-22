// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Pagination from './Pagination.vue'

function setup(page: number, pageCount: number) {
  const wrapper = mount(Pagination, {
    props: { page, pageCount, 'onUpdate:page': (value: number) => wrapper.setProps({ page: value }) },
    slots: { default: '1–8 of 47' },
  })
  return wrapper
}

describe('Pagination', () => {
  it('marks the current page', () => {
    const wrapper = setup(2, 6)
    expect(wrapper.get('[aria-current="page"]').text()).toBe('2')
  })

  it('collapses distant pages into an ellipsis', () => {
    const wrapper = setup(1, 6)
    expect(wrapper.findAll('li').map((li) => li.text())).toEqual(['', '1', '2', '…', '6', ''])
  })

  it('moves with the next and previous buttons and disables them at the ends', async () => {
    const wrapper = setup(1, 3)
    expect(wrapper.get('button[aria-label="Previous page"]').attributes('disabled')).toBeDefined()
    await wrapper.get('button[aria-label="Next page"]').trigger('click')
    expect(wrapper.props('page')).toBe(2)
    await wrapper.get('button[aria-label="Page 3"]').trigger('click')
    expect(wrapper.get('button[aria-label="Next page"]').attributes('disabled')).toBeDefined()
  })

  it('shows the summary slot', () => {
    expect(setup(1, 3).text()).toContain('1–8 of 47')
  })

  it('names the page buttons with the pageLabel function', () => {
    const wrapper = mount(Pagination, { props: { page: 1, pageCount: 2, pageLabel: (n: number) => `Seite ${n}` } })
    expect(wrapper.find('button[aria-label="Seite 2"]').exists()).toBe(true)
    expect(wrapper.find('button[aria-label="Page 2"]').exists()).toBe(false)
  })
})

// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ReorderList from './ReorderList.vue'

const items = [
  { id: 'a', label: 'Map', description: 'Wide' },
  { id: 'b', label: 'Chart' },
  { id: 'c', label: 'Links' },
]

const list = () => mount(ReorderList, { props: { items, label: 'Widgets' } })

describe('ReorderList', () => {
  it('lists the items in an ordered list with the given name', () => {
    const wrapper = list()
    expect(wrapper.get('ol').attributes('aria-label')).toBe('Widgets')
    expect(wrapper.findAll('li')).toHaveLength(3)
    expect(wrapper.text()).toContain('Wide')
  })

  it('names the move buttons after the item', () => {
    const labels = list().findAll('button').map((b) => b.attributes('aria-label'))
    expect(labels.slice(0, 2)).toEqual(['Move Map up', 'Move Map down'])
  })

  it('emits the new index and announces it', async () => {
    const wrapper = list()
    await wrapper.findAll('button')[3]!.trigger('click')
    expect(wrapper.emitted('move')).toEqual([['b', 2]])
    expect(wrapper.get('[role=status]').text()).toBe('Chart moved to position 3 of 3.')
  })

  it('does not move the first item up or the last down', async () => {
    const wrapper = list()
    const buttons = wrapper.findAll('button')
    await buttons[0]!.trigger('click')
    await buttons[5]!.trigger('click')
    expect(wrapper.emitted('move')).toBeUndefined()
    expect(buttons[0]!.attributes('aria-disabled')).toBe('true')
  })
})

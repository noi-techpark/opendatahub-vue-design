// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import MapPanel from './MapPanel.vue'

const areas = [
  { id: 'bolzano', label: 'Bolzano', count: 128, x: 50, y: 60 },
  { id: 'ora', label: 'Ora', count: 18, x: 60, y: 80 },
]

describe('MapPanel', () => {
  it('draws one labelled button per area', () => {
    const wrapper = mount(MapPanel, { props: { areas } })
    const buttons = wrapper.findAll('button')
    expect(buttons).toHaveLength(2)
    expect(buttons[0]!.attributes('aria-label')).toBe('Bolzano: 128 locations')
  })

  it('selects an area on click and clears it on a second click', async () => {
    const wrapper = mount(MapPanel, {
      props: { areas, selected: undefined, 'onUpdate:selected': (id: string | undefined) => wrapper.setProps({ selected: id }) },
    })
    const first = wrapper.findAll('button')[0]!
    await first.trigger('click')
    expect(wrapper.emitted('update:selected')![0]).toEqual(['bolzano'])
    expect(wrapper.findAll('button')[0]!.attributes('aria-pressed')).toBe('true')
    await wrapper.findAll('button')[0]!.trigger('click')
    expect(wrapper.emitted('update:selected')![1]).toEqual([undefined])
  })

  it('sizes the larger count with the larger bubble', () => {
    const wrapper = mount(MapPanel, { props: { areas } })
    const [big, small] = wrapper.findAll('button')
    expect(parseInt((big!.element as HTMLElement).style.width)).toBeGreaterThan(parseInt((small!.element as HTMLElement).style.width))
  })

  it('positions bubbles by percentage', () => {
    const wrapper = mount(MapPanel, { props: { areas } })
    expect((wrapper.findAll('button')[0]!.element as HTMLElement).style.left).toBe('50%')
  })

  it('shows the caption when given', () => {
    expect(mount(MapPanel, { props: { areas, caption: 'Numbers are locations.' } }).text()).toContain('Numbers are locations.')
  })
})

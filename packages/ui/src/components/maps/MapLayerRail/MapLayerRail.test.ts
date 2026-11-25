// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import MapLayerRail from './MapLayerRail.vue'

const layers = [
  { id: 'a', label: 'Inventory', description: 'Static', color: 'map-kind-1' },
  { id: 'b', label: 'Facilities', color: 'map-kind-2' },
  { id: 'c', label: 'Stops', color: 'map-kind-3' },
]

function setup(selected: string[], extra: object = {}) {
  const wrapper = mount(MapLayerRail, {
    props: {
      layers,
      title: 'Layers',
      selected,
      'onUpdate:selected': (value: string[]) => wrapper.setProps({ selected: value }),
      ...extra,
    },
    slots: { default: '<div id="map">map</div>' },
  })
  return wrapper
}

describe('MapLayerRail', () => {
  it('names the group of checkboxes and draws the map beside it', () => {
    const wrapper = setup(['a', 'b', 'c'])
    expect(wrapper.get('legend').text()).toBe('Layers')
    expect(wrapper.find('#map').exists()).toBe(true)
  })

  it('checks the selected layers and shows their colour', () => {
    const wrapper = setup(['b'])
    const boxes = wrapper.findAll('input[type="checkbox"]')
    expect(boxes.map((box) => (box.element as HTMLInputElement).checked)).toEqual([false, true, false])
    expect(wrapper.findAll('li span[style]')[0]?.attributes('style')).toContain('--color-map-kind-1')
  })

  it('turns a layer off and on, keeping the order of the layers', async () => {
    const wrapper = setup(['a', 'b', 'c'])
    await wrapper.findAll('input[type="checkbox"]')[1]!.setValue(false)
    expect(wrapper.props('selected')).toEqual(['a', 'c'])
    await wrapper.findAll('input[type="checkbox"]')[1]!.setValue(true)
    expect(wrapper.props('selected')).toEqual(['a', 'b', 'c'])
  })

  it('has buttons to turn every layer on or off when it gets their texts', async () => {
    const wrapper = setup(['a'], { allLabel: 'Show all', clearLabel: 'Hide all' })
    const [all, none] = wrapper.findAll('button')
    expect(all!.attributes('aria-disabled')).toBe('false')
    await all!.trigger('click')
    expect(wrapper.props('selected')).toEqual(['a', 'b', 'c'])
    expect(all!.attributes('aria-disabled')).toBe('true')
    await none!.trigger('click')
    expect(wrapper.props('selected')).toEqual([])
  })

  it('keeps the focus on the button it was pressed on, which then does nothing', async () => {
    const wrapper = setup(['a', 'b', 'c'], { allLabel: 'Show all', clearLabel: 'Hide all' })
    const none = wrapper.findAll('button')[1]!
    none.element.focus()
    await none.trigger('click')
    expect(wrapper.props('selected')).toEqual([])
    expect(none.attributes('aria-disabled')).toBe('true')
    expect(none.attributes('disabled')).toBeUndefined()
    await none.trigger('click')
    expect(wrapper.props('selected')).toEqual([])
  })

  it('writes the initial of a layer in its swatch', () => {
    const wrapper = setup(['a'], { layers: [{ id: 'a', label: 'A', color: 'map-kind-1', initial: 'B' }] })
    expect(wrapper.get('li span[style]').text()).toBe('B')
  })

  it('has no buttons without their texts', () => {
    expect(setup(['a']).findAll('button')).toHaveLength(0)
  })
})

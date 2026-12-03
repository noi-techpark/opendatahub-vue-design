// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import MapLayerRail from './MapLayerRail.vue'

const layers = [
  { id: 'a', label: 'Inventory', color: 'map-kind-1' },
  { id: 'b', label: 'Facilities', color: 'map-kind-2' },
]

function setup(extra: object = {}) {
  const wrapper = mount(MapLayerRail, {
    props: {
      layers,
      title: 'Layers',
      selected: ['a'],
      'onUpdate:selected': (value: string[]) => wrapper.setProps({ selected: value }),
      ...extra,
    },
    slots: { default: '<div id="map">map</div>' },
  })
  return wrapper
}

describe('MapLayerRail', () => {
  it('draws the list of layers and the map beside it', () => {
    const wrapper = setup()
    expect(wrapper.get('legend').text()).toBe('Layers')
    expect(wrapper.find('#map').exists()).toBe(true)
  })

  it('hands the selection, the buttons and the filter to the list', async () => {
    const many = Array.from({ length: 9 }, (_, index) => ({ id: `l${index}`, label: `Layer ${index}`, color: 'map-kind-1' }))
    const wrapper = setup({ layers: many, allLabel: 'Show all', clearLabel: 'Hide all', filterLabel: 'Filter layers' })
    await wrapper.findAll('button')[0]!.trigger('click')
    expect(wrapper.props('selected')).toHaveLength(9)
    await wrapper.get('input[type="search"]').setValue('Layer 3')
    expect(wrapper.findAll('input[type="checkbox"]')).toHaveLength(1)
  })

  it('ties the rail to the height of the map from lg up when asked', () => {
    const tied = setup({ tied: true }).get('fieldset')
    expect(tied.classes()).toEqual(expect.arrayContaining(['lg:absolute', 'lg:inset-0']))
    expect(setup().get('fieldset').classes()).not.toContain('lg:absolute')
  })
})

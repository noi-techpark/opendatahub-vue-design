// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import { provideLinkComponent } from '../../../utils/link'
import { mapSymbolPaths } from '../../../utils/maps/symbols'
import MapLayerList from './MapLayerList.vue'

const layers = [
  { id: 'a', label: 'Inventory', description: 'Static', color: 'map-kind-1' },
  { id: 'b', label: 'Facilities', color: 'map-kind-2' },
  { id: 'c', label: 'Stops', color: 'map-kind-3' },
]

function setup(selected: string[], extra: object = {}) {
  const wrapper = mount(MapLayerList, {
    props: {
      layers,
      title: 'Layers',
      selected,
      'onUpdate:selected': (value: string[]) => wrapper.setProps({ selected: value }),
      ...extra,
    },
  })
  return wrapper
}

describe('MapLayerList', () => {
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

  it('names the group of checkboxes', () => {
    expect(setup(['a', 'b', 'c']).get('legend').text()).toBe('Layers')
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

  it('draws the symbol of the layer marker in its swatch in place of the initial', () => {
    const wrapper = setup(['a'], { layers: [{ id: 'a', label: 'Stops', color: 'map-kind-1', initial: 'S', marker: { symbol: 'stop' } }] })
    const swatch = wrapper.get('li span[style]')
    expect(swatch.text()).toBe('')
    expect(swatch.get('svg').attributes('aria-hidden')).toBe('true')
    expect(swatch.get('path').attributes('d')).toBe(mapSymbolPaths.stop)
    expect(swatch.attributes('style')).toContain('--color-map-kind-1')
  })

  it('draws the initial when the marker names no symbol, and hides the swatch from assistive technology either way', () => {
    const wrapper = setup(['a'], {
      layers: [
        { id: 'a', label: 'Routes', color: 'map-kind-1', initial: 'R', marker: {} },
        { id: 'b', label: 'Stops', color: 'map-kind-2', marker: { symbol: 'station' } },
      ],
    })
    const swatches = wrapper.findAll('li span[style]')
    expect(swatches[0]!.text()).toBe('R')
    expect(swatches[0]!.find('svg').exists()).toBe(false)
    expect(swatches[1]!.get('path').attributes('d')).toBe(mapSymbolPaths.station)
    expect(swatches.every((swatch) => swatch.element.closest('[aria-hidden="true"]') !== null)).toBe(true)
  })

  it('has no buttons without their texts', () => {
    expect(setup(['a']).findAll('button')).toHaveLength(0)
  })

  describe('with listed rows', () => {
    const listed = {
      kind: 'listed' as const,
      id: 'gtfs',
      label: 'GTFS static',
      meta: 'sta-timetables.gtfs',
      note: 'Not on the map',
      href: '/datasets/sta/gtfs',
      linkLabel: 'Open page',
    }
    const mixed = [layers[0]!, listed, layers[1]!]

    it('draws a row without a switch, with its name, id line, note and link', () => {
      const wrapper = setup(['a'], { layers: mixed })
      expect(wrapper.findAll('input[type="checkbox"]')).toHaveLength(2)
      const row = wrapper.findAll('li')[1]!
      expect(row.find('input').exists()).toBe(false)
      expect(row.text()).toContain('GTFS static')
      expect(row.text()).toContain('sta-timetables.gtfs')
      expect(row.text()).toContain('Not on the map')
      expect(row.get('a').attributes('href')).toBe('/datasets/sta/gtfs')
    })

    it('names the link by its text and the row, so the links of several rows differ', () => {
      const wrapper = setup(['a'], { layers: [listed, { ...listed, id: 'other', label: 'Other feed', href: '/o' }] })
      const names = wrapper.findAll('a').map((a) =>
        a
          .attributes('aria-labelledby')!
          .split(' ')
          .map((id) => wrapper.get(`[id="${id}"]`).text())
          .join(' '),
      )
      expect(names).toEqual(['Open page GTFS static', 'Open page Other feed'])
    })

    it('has no link without an href', () => {
      const wrapper = setup([], { layers: [{ ...listed, href: undefined }] })
      expect(wrapper.find('a').exists()).toBe(false)
      expect(wrapper.text()).toContain('Not on the map')
    })

    it('leaves listed rows out of the selection, whatever the buttons and switches do', async () => {
      const wrapper = setup([], { layers: mixed, allLabel: 'Show all', clearLabel: 'Hide all' })
      await wrapper.findAll('button')[0]!.trigger('click')
      expect(wrapper.props('selected')).toEqual(['a', 'b'])
      expect(wrapper.findAll('button')[0]!.attributes('aria-disabled')).toBe('true')
      await wrapper.findAll('input[type="checkbox"]')[0]!.setValue(false)
      expect(wrapper.props('selected')).toEqual(['b'])
      await wrapper.findAll('input[type="checkbox"]')[0]!.setValue(true)
      expect(wrapper.props('selected')).toEqual(['a', 'b'])
    })

    it('has no on/off buttons when no entry is a layer', () => {
      expect(setup([], { layers: [listed], allLabel: 'Show all', clearLabel: 'Hide all' }).findAll('button')).toHaveLength(0)
    })

    it('shows the summary and describes the group by it', () => {
      const wrapper = setup(['a'], { layers: mixed, summary: '3 distributions · 2 on the map' })
      const summary = wrapper.get('fieldset > p')
      expect(summary.text()).toBe('3 distributions · 2 on the map')
      expect(wrapper.get('fieldset').attributes('aria-describedby')).toBe(summary.attributes('id'))
    })

    it('has no description without a summary', () => {
      expect(setup(['a']).get('fieldset').attributes('aria-describedby')).toBeUndefined()
    })

    it('routes an internal link through the provided link component', () => {
      const Routed = defineComponent({ props: { to: { type: String, required: true } }, setup: (p, { slots }) => () => h('a', { 'data-routed': p.to }, slots.default?.()) })
      const wrapper = mount(
        defineComponent({
          setup() {
            provideLinkComponent(Routed)
            return () => h(MapLayerList, { layers: mixed, title: 'Layers', selected: [] })
          },
        }),
      )
      expect(wrapper.get('a').attributes('data-routed')).toBe('/datasets/sta/gtfs')
    })
  })

  describe('buttons', () => {
    it('come before the list', () => {
      const wrapper = setup(['a'], { allLabel: 'Show all', clearLabel: 'Hide all' })
      const order = wrapper.get('fieldset').findAll('button, ul').map((node) => node.element.tagName)
      expect(order).toEqual(['BUTTON', 'BUTTON', 'UL'])
    })

    it('stay in view while a drawer scrolls, with the filter', () => {
      const wrapper = setup(['a'], { allLabel: 'Show all', clearLabel: 'Hide all' })
      expect(wrapper.get('button').element.parentElement!.parentElement!.classList.contains('sticky')).toBe(true)
    })
  })

  describe('filter', () => {
    const many = Array.from({ length: 9 }, (_, index) => ({ id: `l${index}`, label: `Layer ${index}${index === 4 ? ' roads' : ''}`, color: 'map-kind-1' }))
    const filtering = { layers: many, filterLabel: 'Filter layers' }

    it('is drawn only above the threshold, and only when it has a label', () => {
      expect(setup([], filtering).find('input[type="search"]').exists()).toBe(true)
      expect(setup([], { layers: many.slice(0, 8), filterLabel: 'Filter layers' }).find('input[type="search"]').exists()).toBe(false)
      expect(setup([], { layers: many }).find('input[type="search"]').exists()).toBe(false)
      expect(setup([], { ...filtering, filterAbove: 9 }).find('input[type="search"]').exists()).toBe(false)
    })

    it('narrows the list by name without touching the selection, and says when nothing matches', async () => {
      const wrapper = setup(['l0'], filtering)
      const field = wrapper.get('input[type="search"]')
      expect(field.attributes('aria-label') ?? wrapper.get('label').text()).toContain('Filter layers')
      await field.setValue('roads')
      expect(wrapper.findAll('input[type="checkbox"]')).toHaveLength(1)
      expect(wrapper.props('selected')).toEqual(['l0'])
      await field.setValue('zzz')
      expect(wrapper.findAll('input[type="checkbox"]')).toHaveLength(0)
      expect(wrapper.text()).toContain('No layer matches.')
      expect(wrapper.get('[role="status"]').text()).toBe('No layer matches.')
    })

    it('keeps the filter text itself when the page binds nothing', async () => {
      const wrapper = setup([], filtering)
      await wrapper.get('input[type="search"]').setValue('roads')
      expect((wrapper.get('input[type="search"]').element as HTMLInputElement).value).toBe('roads')
      expect(wrapper.findAll('input[type="checkbox"]')).toHaveLength(1)
    })

    it('holds its text in v-model:filter', async () => {
      const wrapper = setup([], { ...filtering, filter: 'roads', 'onUpdate:filter': (value: string) => wrapper.setProps({ filter: value }) })
      expect(wrapper.findAll('input[type="checkbox"]')).toHaveLength(1)
      await wrapper.get('input[type="search"]').setValue('')
      expect(wrapper.props('filter')).toBe('')
      expect(wrapper.findAll('input[type="checkbox"]')).toHaveLength(9)
    })

    it('does not hide layers while there is no field to bring them back', () => {
      const wrapper = setup([], { layers: many.slice(0, 3), filterLabel: 'Filter layers', filter: 'roads' })
      expect(wrapper.findAll('input[type="checkbox"]')).toHaveLength(3)
    })
  })
})

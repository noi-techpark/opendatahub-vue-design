// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fakes } from '../../../utils/maps/maplibre.fake'
import { drawn } from '../../../utils/maps/terradraw.fake'
import MapAreaFilter from './MapAreaFilter.vue'
import type { AreaFilterValue } from './MapAreaFilter.vue'

vi.mock('maplibre-gl', async () => await import('../../../utils/maps/maplibre.fake'))
vi.mock('terra-draw', async () => await import('../../../utils/maps/terradraw.fake'))
vi.mock('terra-draw-maplibre-gl-adapter', async () => await import('../../../utils/maps/terradraw.fake'))

const ring = [[11, 46], [12, 46], [12, 47], [11, 47], [11, 46]]
const rectangle: AreaFilterValue = { geometry: { type: 'Polygon', coordinates: [ring as [number, number][]] }, bbox: [11, 46, 12, 47] }

async function mountFilter(props: Record<string, unknown> = {}) {
  const wrapper = mount(MapAreaFilter, { props, attachTo: document.body })
  await vi.waitFor(() => expect(fakes.maps).toHaveLength(1))
  fakes.maps[0]!.fire('style.load')
  await vi.waitFor(() => expect(drawn.instances).toHaveLength(1))
  await flushPromises()
  return { wrapper, draw: drawn.instances[0]!, map: fakes.maps[0]! }
}

/** Mounts the filter and waits for its map to exist, but not for the drawing to attach. */
async function mountBeforeDrawing(props: Record<string, unknown> = {}) {
  const wrapper = mount(MapAreaFilter, { props, attachTo: document.body })
  await vi.waitFor(() => expect(fakes.maps).toHaveLength(1))
  const attach = async () => {
    fakes.maps[0]!.fire('style.load')
    await vi.waitFor(() => expect(drawn.instances).toHaveLength(1))
    await flushPromises()
    return drawn.instances[0]!
  }
  return { wrapper, attach }
}

const buttonNamed = (wrapper: ReturnType<typeof mount>, name: string) => wrapper.findAll('button').find((b) => b.text() === name)!

describe('MapAreaFilter', () => {
  beforeEach(() => {
    fakes.reset()
    drawn.reset()
  })
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('emits the drawn rectangle as a GeoJSON polygon with its bbox', async () => {
    const { wrapper, draw } = await mountFilter()
    await buttonNamed(wrapper, 'Draw rectangle').trigger('click')
    expect(draw.mode).toBe('rectangle')
    draw.finishDrawing({ type: 'Polygon', coordinates: [ring] })
    await flushPromises()
    expect(wrapper.emitted('update:modelValue')!.at(-1)).toEqual([rectangle])
    expect(draw.mode).toBe('select')
  })

  it('emits a drawn polygon with the bbox that encloses it', async () => {
    const { wrapper, draw } = await mountFilter()
    await buttonNamed(wrapper, 'Draw polygon').trigger('click')
    expect(draw.mode).toBe('polygon')
    const triangle = [[11, 46], [13, 46], [12, 48], [11, 46]]
    draw.finishDrawing({ type: 'Polygon', coordinates: [triangle] })
    const [value] = wrapper.emitted('update:modelValue')!.at(-1) as [AreaFilterValue]
    expect(value.bbox).toEqual([11, 46, 13, 48])
    expect(value.geometry.coordinates[0]).toEqual(triangle)
  })

  it('emits undefined when the area is cleared', async () => {
    const { wrapper, draw } = await mountFilter({ modelValue: rectangle })
    await buttonNamed(wrapper, 'Clear area').trigger('click')
    expect(wrapper.emitted('update:modelValue')!.at(-1)).toEqual([undefined])
    expect(draw.features).toHaveLength(0)
  })

  it('shows an area set from outside as an editable rectangle and fills the coordinate fields', async () => {
    const { wrapper, draw } = await mountFilter({ modelValue: rectangle })
    expect(draw.features[0]!.properties.mode).toBe('rectangle')
    expect(wrapper.findAll('input').map((i) => i.element.value)).toEqual(['11', '46', '12', '47'])
  })

  it('sets a rectangle from the coordinate fields, the way without a pointer', async () => {
    const { wrapper } = await mountFilter()
    const inputs = wrapper.findAll('input')
    for (const [i, value] of ['10.5', '46,2', '11.5', '46.9'].entries()) await inputs[i]!.setValue(value)
    await wrapper.find('form').trigger('submit')
    const [value] = wrapper.emitted('update:modelValue')!.at(-1) as [AreaFilterValue]
    expect(value.bbox).toEqual([10.5, 46.2, 11.5, 46.9])
    expect(value.geometry.coordinates[0]).toHaveLength(5)
  })

  it('keeps coordinates typed before the drawing attached, so they can still be set', async () => {
    const { wrapper, attach } = await mountBeforeDrawing()
    for (const [i, value] of ['10.5', '46.2', '11.5', '46.9'].entries()) await wrapper.findAll('input')[i]!.setValue(value)
    await attach()
    expect(wrapper.findAll('input').map((i) => i.element.value)).toEqual(['10.5', '46.2', '11.5', '46.9'])
    await wrapper.find('form').trigger('submit')
    const [value] = wrapper.emitted('update:modelValue')!.at(-1) as [AreaFilterValue]
    expect(value.bbox).toEqual([10.5, 46.2, 11.5, 46.9])
  })

  it('draws an area set before the drawing attached once it does, and keeps it in the model', async () => {
    const { wrapper, attach } = await mountBeforeDrawing()
    const inputs = wrapper.findAll('input')
    for (const [i, value] of ['11', '46', '12', '47'].entries()) await inputs[i]!.setValue(value)
    await wrapper.find('form').trigger('submit')
    const [set] = wrapper.emitted('update:modelValue')!.at(-1) as [AreaFilterValue]
    await wrapper.setProps({ modelValue: set })
    const draw = await attach()
    expect(draw.features[0]!.properties.mode).toBe('rectangle')
    expect(wrapper.emitted('update:modelValue')!.at(-1)).toEqual([set])
  })

  it.each([['12', '46', '11', '47'], ['11', '46', '12', '95'], ['a', '46', '12', '47'], ['', '46', '12', '47']])('refuses the fields %j', async (...edges) => {
    const { wrapper } = await mountFilter()
    for (const [i, value] of edges.entries()) await wrapper.findAll('input')[i]!.setValue(value)
    await wrapper.find('form').trigger('submit')
    expect(wrapper.find('[role=alert]').exists()).toBe(true)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('works without points and shows given points display-only', async () => {
    const { map } = await mountFilter({ points: [{ id: 'a', lng: 11.2, lat: 46.2, label: 'A' }] })
    expect(map.getSource('mapview-points')).toBeDefined()
    expect(document.body.querySelector('button[aria-label="A"]')).toBeNull()
  })

  it('offers only the tools asked for', async () => {
    const { wrapper } = await mountFilter({ tools: ['rectangle'] })
    expect(wrapper.findAll('button').map((b) => b.text())).toEqual(expect.arrayContaining(['Draw rectangle']))
    expect(wrapper.findAll('button').map((b) => b.text())).not.toContain('Draw polygon')
  })

  it('stops drawing on unmount', async () => {
    const { wrapper, draw } = await mountFilter()
    wrapper.unmount()
    expect(draw.stopped).toBe(true)
  })
})

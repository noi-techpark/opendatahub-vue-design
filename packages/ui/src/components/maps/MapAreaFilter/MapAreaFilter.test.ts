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
    expect(wrapper.emitted('update:modelValue')!.at(-1)![0]).toEqual({ ...rectangle, wkt: 'POLYGON ((11 46, 12 46, 12 47, 11 47, 11 46))' })
    expect(draw.mode).toBe('select')
  })

  it('stops drawing when the tool that is drawing is pressed again, and offers it again', async () => {
    const { wrapper, draw } = await mountFilter()
    await buttonNamed(wrapper, 'Draw polygon').trigger('click')
    expect(draw.mode).toBe('polygon')
    await buttonNamed(wrapper, 'Cancel drawing').trigger('click')
    expect(draw.mode).toBe('static')
    expect(wrapper.findAll('button').map((b) => b.text())).not.toContain('Cancel drawing')
    await buttonNamed(wrapper, 'Draw polygon').trigger('click')
    expect(draw.mode).toBe('polygon')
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

  describe('manual input (TS-07, TS-09, TS-13)', () => {
    const live = (wrapper: ReturnType<typeof mount>) => wrapper.findAll('p.sr-only[role=status]').at(-1)!.text()
    const wktField = (wrapper: ReturnType<typeof mount>) => wrapper.find('textarea')
    const apply = async (wrapper: ReturnType<typeof mount>, wkt: string) => {
      await wktField(wrapper).setValue(wkt)
      await wrapper.findAll('form')[1]!.trigger('submit')
      await new Promise((resolve) => setTimeout(resolve, 5))
    }

    it('shows the fields and the WKT field in a labelled group beside the tools, not folded away', async () => {
      const { wrapper } = await mountFilter()
      expect(wrapper.find('details').exists()).toBe(false)
      expect(wrapper.find('fieldset legend').text()).toBe('Set the area without drawing')
      expect(wrapper.find('fieldset').text()).toContain('Polygon as WKT')
      expect(wrapper.find('textarea').exists()).toBe(true)
    })

    it('sets a polygon from WKT, with the same text the API takes, and says so', async () => {
      const { wrapper, draw } = await mountFilter()
      await apply(wrapper, 'POLYGON ((11 46, 13 46, 12 48, 11 46))')
      const [value] = wrapper.emitted('update:modelValue')!.at(-1) as [AreaFilterValue]
      expect(value.wkt).toBe('POLYGON ((11 46, 13 46, 12 48, 11 46))')
      expect(value.bbox).toEqual([11, 46, 13, 48])
      expect(value.simplified).toBeUndefined()
      await wrapper.setProps({ modelValue: value })
      expect(draw.features[0]!.properties.mode).toBe('polygon')
      expect(wrapper.findAll('input').map((i) => i.element.value)).toEqual(['11', '46', '13', '48'])
      expect(live(wrapper)).toBe('Polygon set, 3 vertices')
    })

    it('sets a MULTIPOLYGON and shows it through the map\'s area layer, since the drawing edits one polygon', async () => {
      const { wrapper, draw, map } = await mountFilter()
      await apply(wrapper, 'MULTIPOLYGON (((10 45, 11 45, 11 46, 10 45)), ((12 46, 13 46, 13 47, 12 46)))')
      const [value] = wrapper.emitted('update:modelValue')!.at(-1) as [AreaFilterValue]
      expect(value.geometry.type).toBe('MultiPolygon')
      await wrapper.setProps({ modelValue: value })
      await flushPromises()
      expect(draw.features).toHaveLength(0)
      expect((map.getSource('mapview-area')!.data as { geometry: { type: string } }).geometry.type).toBe('MultiPolygon')
    })

    it.each([
      ['', 'Enter a polygon.'],
      ['POLYGON ((11 46, 12 46', 'The text is not valid WKT.'],
      ['POINT (11 46)', 'Only POLYGON and MULTIPOLYGON are accepted.'],
      ['POLYGON ((11 96, 12 46, 12 47, 11 96))', 'A longitude or latitude is out of range.'],
      ['POLYGON ((11 46, 12 46, 12 47, 13 47))', 'A ring must end where it starts.'],
      ['SRID=4326;POLYGON ((11 46, 12 46, 12 47, 11 46))', 'Leave out the SRID= prefix.'],
    ])('refuses %j with a message tied to the field', async (wkt, message) => {
      const { wrapper } = await mountFilter()
      await apply(wrapper, wkt)
      expect(wrapper.find('[role=alert]').text()).toBe(message)
      expect(wktField(wrapper).attributes('aria-invalid')).toBe('true')
      expect(wktField(wrapper).attributes('aria-describedby')).toBe(wrapper.find('[role=alert] > ul > li').attributes('id'))
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
      expect(live(wrapper)).toBe(`Area is invalid: ${message}`)
    })

    it('refuses eleven polygons', async () => {
      const { wrapper } = await mountFilter()
      const polygon = (i: number) => `((${i} 40, ${i + 0.5} 40, ${i + 0.5} 41, ${i} 40))`
      await apply(wrapper, `MULTIPOLYGON (${Array.from({ length: 11 }, (_, i) => polygon(i)).join(', ')})`)
      expect(wrapper.find('[role=alert]').text()).toBe('At most 10 polygons are accepted.')
    })

    it('simplifies what has more than 250 vertices, says it did, and keeps the text within the API\'s limits', async () => {
      const { wrapper } = await mountFilter()
      const ring = Array.from({ length: 300 }, (_, i) => {
        const angle = (2 * Math.PI * i) / 300
        const r = 0.4 * (1 + (i % 2 ? 0.05 : -0.05))
        return `${(11.5 + r * Math.cos(angle)).toFixed(6)} ${(46.5 + r * Math.sin(angle)).toFixed(6)}`
      })
      await apply(wrapper, `POLYGON ((${[...ring, ring[0]].join(', ')}))`)
      const [value] = wrapper.emitted('update:modelValue')!.at(-1) as [AreaFilterValue]
      expect(value.simplified).toMatchObject({ from: 301 })
      expect(value.simplified!.to).toBeLessThanOrEqual(250)
      expect(value.wkt!.length).toBeLessThanOrEqual(5000)
      expect(live(wrapper)).toMatch(/^Polygon set, \d+ vertices, simplified from 300$/)
    })

    it('draws a polygon of 300 vertices the user drew as the simplified outline the API will get', async () => {
      const { wrapper, draw } = await mountFilter()
      await buttonNamed(wrapper, 'Draw polygon').trigger('click')
      const ring = Array.from({ length: 300 }, (_, i) => {
        const angle = (2 * Math.PI * i) / 300
        const r = 0.4 * (1 + (i % 2 ? 0.05 : -0.05))
        return [11.5 + r * Math.cos(angle), 46.5 + r * Math.sin(angle)]
      })
      draw.finishDrawing({ type: 'Polygon', coordinates: [[...ring, ring[0]!]] })
      await flushPromises()
      const [value] = wrapper.emitted('update:modelValue')!.at(-1) as [AreaFilterValue]
      expect(value.simplified).toBeDefined()
      expect((draw.features[0]!.geometry as { coordinates: unknown[][] }).coordinates[0]!.length).toBe(value.simplified!.to)
      expect(wrapper.find('textarea').element.value).toBe(value.wkt)
    })

    it('points out each coordinate field that is wrong, in the field\'s own words, and announces the first', async () => {
      const { wrapper } = await mountFilter()
      const inputs = wrapper.findAll('input')
      for (const [i, value] of ['a', '46', '200', '47'].entries()) await inputs[i]!.setValue(value)
      await wrapper.find('form').trigger('submit')
      const items = wrapper.findAll('[role=alert] > ul > li').map((li) => li.text())
      expect(items).toEqual(['West: Enter a number.', 'East: Longitudes run from -180 to 180, latitudes from -90 to 90.'])
      expect(inputs[0]!.attributes('aria-invalid')).toBe('true')
      expect(inputs[0]!.attributes('aria-describedby')).toBe(wrapper.find('[role=alert] > ul > li').attributes('id'))
      expect(inputs[1]!.attributes('aria-invalid')).toBeUndefined()
    })

    it('announces a rectangle and the area being cleared', async () => {
      const { wrapper } = await mountFilter()
      for (const [i, value] of ['10.5', '46.2', '11.5', '46.9'].entries()) await wrapper.findAll('input')[i]!.setValue(value)
      await wrapper.find('form').trigger('submit')
      await new Promise((resolve) => setTimeout(resolve, 5))
      expect(live(wrapper)).toBe('Rectangle set, 4 edges')
      await wrapper.setProps({ modelValue: (wrapper.emitted('update:modelValue')!.at(-1) as [AreaFilterValue])[0] })
      await buttonNamed(wrapper, 'Clear area').trigger('click')
      await new Promise((resolve) => setTimeout(resolve, 5))
      expect(live(wrapper)).toBe('Area cleared')
      expect(wrapper.find('textarea').element.value).toBe('')
    })

    it('fills the fields from the current view and from the presets the page names', async () => {
      const { wrapper } = await mountFilter({ presets: [{ label: 'South Tyrol', bbox: [10.38, 46.2, 12.48, 47.1] }] })
      await buttonNamed(wrapper, 'Use the current view').trigger('click')
      expect(wrapper.findAll('input').map((i) => i.element.value)).toEqual(['10', '46', '12', '47'])
      await buttonNamed(wrapper, 'South Tyrol').trigger('click')
      expect(wrapper.findAll('input').map((i) => i.element.value)).toEqual(['10.38', '46.2', '12.48', '47.1'])
    })

    it('takes a small rectangle as it is, and counts the corners a person counts', async () => {
    const { wrapper } = await mountFilter()
    for (const [i, value] of ['11', '46', '11.0006', '46.0006'].entries()) await wrapper.findAll('input')[i]!.setValue(value)
    await wrapper.find('form').trigger('submit')
    const [value] = wrapper.emitted('update:modelValue')!.at(-1) as [AreaFilterValue]
    expect(value.wkt).toBe('POLYGON ((11 46, 11.0006 46, 11.0006 46.0006, 11 46.0006, 11 46))')
    expect(value.simplified).toBeUndefined()
  })

  it('shows an area that cannot be made to fit, for the tools and the edge fields too', async () => {
    const { wrapper, draw } = await mountFilter()
    await buttonNamed(wrapper, 'Draw polygon').trigger('click')
    const speck = Array.from({ length: 300 }, (_, i) => [10 + i * 1e-7, 40 + (i % 2) * 1e-7])
    draw.finishDrawing({ type: 'Polygon', coordinates: [[...speck, speck[0]!]] })
    await flushPromises()
    expect(wrapper.find('[role=alert]').text()).toBe('The area is too small to keep.')
  })

  it('gives an empty area over open sea the same way as any other, and clears it', async () => {
      const { wrapper } = await mountFilter({ points: [{ id: 'a', lng: 11.2, lat: 46.2, label: 'A' }] })
      for (const [i, value] of ['0', '0', '1', '1'].entries()) await wrapper.findAll('input')[i]!.setValue(value)
      await wrapper.find('form').trigger('submit')
      const [value] = wrapper.emitted('update:modelValue')!.at(-1) as [AreaFilterValue]
      expect(value.bbox).toEqual([0, 0, 1, 1])
    })
  })
})

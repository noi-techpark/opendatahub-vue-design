// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fakes, getWorkerUrl } from '../../../utils/maps/maplibre.fake'
import { configureMap } from '../../../utils/maps/useMapInstance'
import type { FakeMap } from '../../../utils/maps/maplibre.fake'
import MapView from './MapView.vue'
import type { MapPoint } from './MapView.vue'

vi.mock('maplibre-gl', async () => await import('../../../utils/maps/maplibre.fake'))

const points: MapPoint[] = [
  { id: 'a', lng: 11.35, lat: 46.49, label: 'Parking Bolzano', initial: 'P', kind: 'parking' },
  { id: 'b', lng: 11.16, lat: 46.67, label: 'Parking Merano', initial: 'P', kind: 'sensors' },
]

const rendered = (...ids: string[]) =>
  ids.map((id) => {
    const point = points.find((p) => p.id === id)!
    return { properties: { id }, geometry: { type: 'Point' as const, coordinates: [point.lng, point.lat] as [number, number] } }
  })

async function mountMap(props: Record<string, unknown> = {}, slots: Record<string, string> = {}) {
  const before = fakes.maps.length
  const wrapper = mount(MapView, { props: { points, ...props }, slots, attachTo: document.body })
  await vi.waitFor(() => expect(fakes.maps.length).toBeGreaterThan(before))
  await flushPromises()
  const map = fakes.maps[before] as FakeMap
  map.fire('style.load')
  return { wrapper, map }
}

async function paint(map: FakeMap, features = fakes.rendered) {
  fakes.rendered = features
  map.fire('idle')
  await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))
  await flushPromises()
}

describe('MapView', () => {
  beforeEach(() => fakes.reset())
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('creates the map with the style, centre and zoom it was given', async () => {
    await mountMap({ styleUrl: 'https://example.test/style.json', center: [10, 45], zoom: 5 })
    expect(fakes.maps[0]!.options).toMatchObject({ style: 'https://example.test/style.json', center: [10, 45], zoom: 5 })
  })

  it('hands MapLibre the worker URL the host configured', async () => {
    configureMap({ workerUrl: '/assets/worker.mjs' })
    await mountMap()
    expect(getWorkerUrl()).toBe('/assets/worker.mjs')
  })

  it('feeds the points to a GeoJSON source and updates it when they change', async () => {
    const { wrapper, map } = await mountMap()
    const data = map.getSource('points')!.data as { features: Array<{ geometry: { coordinates: number[] }; properties: { id: string } }> }
    expect(data.features.map((f) => f.properties.id)).toEqual(['a', 'b'])
    expect(data.features[0]!.geometry.coordinates).toEqual([11.35, 46.49])

    await wrapper.setProps({ points: [points[0]!] })
    expect((map.getSource('points')!.data as { features: unknown[] }).features).toHaveLength(1)
  })

  it('clusters only above the threshold and rebuilds the source when it is crossed', async () => {
    const { wrapper, map } = await mountMap({ clusterAbove: 2 })
    expect(map.getSource('points')!.spec.cluster).toBe(false)
    await wrapper.setProps({ points: [...points, { id: 'c', lng: 11, lat: 46, label: 'C' }] })
    expect(map.getSource('points')!.spec.cluster).toBe(true)
  })

  it('fits the view to the points once per set of ids', async () => {
    const { wrapper, map } = await mountMap()
    expect(map.calls.filter(([name]) => name === 'fitBounds')).toHaveLength(1)
    await wrapper.setProps({ points: [...points] })
    expect(map.calls.filter(([name]) => name === 'fitBounds')).toHaveLength(1)
    await wrapper.setProps({ points: [points[0]!] })
    expect(map.calls.filter(([name]) => name === 'fitBounds')).toHaveLength(2)
  })

  it('does not move the view when fitToData is off', async () => {
    const { map } = await mountMap({ fitToData: false })
    expect(map.calls.some(([name]) => name === 'fitBounds')).toBe(false)
  })

  it('draws a button marker for each rendered point and clusters as a count', async () => {
    const { map } = await mountMap()
    await paint(map, [
      ...rendered('a'),
      { properties: { cluster: true, cluster_id: 7, point_count: 12 }, geometry: { type: 'Point', coordinates: [11.1, 46.6] } },
    ])
    expect(fakes.markers).toHaveLength(2)
    const names = [...document.body.querySelectorAll('button')].map((b) => b.getAttribute('aria-label'))
    expect(names).toContain('Parking Bolzano')
    expect(names).toContain('12 places, zoom in')
  })

  it('selects a point through v-model:selected and clears it on a second press', async () => {
    const { wrapper, map } = await mountMap()
    await paint(map, rendered('a', 'b'))
    const button = [...document.body.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === 'Parking Merano')!
    button.click()
    await flushPromises()
    expect(wrapper.emitted('update:selected')![0]).toEqual(['b'])
    await wrapper.setProps({ selected: 'b' })
    expect(button.getAttribute('aria-pressed')).toBe('true')
    button.click()
    expect(wrapper.emitted('update:selected')![1]).toEqual([undefined])
  })

  it('colours a pin by the kind of its place, and greys the other kinds out once one is selected', async () => {
    const { wrapper, map } = await mountMap()
    await paint(map, rendered('a', 'b'))
    const pin = (name: string) => document.body.querySelector<SVGElement>(`button[aria-label="${name}"] svg`)!
    expect(pin('Parking Bolzano').style.color).toMatch(/^hsl\(/)
    expect(pin('Parking Bolzano').style.color).not.toBe(pin('Parking Merano').style.color)
    expect(pin('Parking Merano').getAttribute('class')).not.toContain('text-map-pin-dimmed')
    await wrapper.setProps({ selected: 'a' })
    expect(pin('Parking Merano').getAttribute('class')).toContain('text-map-pin-dimmed')
    expect(pin('Parking Bolzano').getAttribute('class')).not.toContain('text-map-pin-dimmed')
  })

  it('shows the count on every pin, 1 for a single place', async () => {
    const { map } = await mountMap()
    await paint(map, rendered('a'))
    expect(document.body.querySelector('button[aria-label="Parking Bolzano"] svg text:last-child')!.textContent).toBe('1')
  })

  it('centres the map on a point selected from outside, without animation under reduced motion', async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('reduce'), addEventListener() {}, removeEventListener() {} }))
    const { wrapper, map } = await mountMap()
    await wrapper.setProps({ selected: 'b' })
    const ease = map.calls.find(([name]) => name === 'easeTo')!
    expect(ease[1]).toMatchObject({ center: [11.16, 46.67], duration: 0 })
    vi.unstubAllGlobals()
  })

  it('zooms into a cluster to the level where it splits', async () => {
    const { map } = await mountMap()
    await paint(map, [{ properties: { cluster: true, cluster_id: 7, point_count: 12 }, geometry: { type: 'Point', coordinates: [11.1, 46.6] } }])
    document.body.querySelector<HTMLButtonElement>('button[aria-label="12 places, zoom in"]')!.click()
    await flushPromises()
    expect(map.calls.find(([name]) => name === 'easeTo')![1]).toMatchObject({ center: [11.1, 46.6], zoom: 12 })
  })

  it('moves focus between markers with the arrow keys, west to east, and keeps one tab stop', async () => {
    const { map } = await mountMap()
    await paint(map, rendered('a', 'b'))
    const [merano, bolzano] = ['Parking Merano', 'Parking Bolzano'].map((name) => [...document.body.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === name)!)
    expect([merano!.tabIndex, bolzano!.tabIndex]).toEqual([0, -1])
    merano!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
    await flushPromises()
    expect(document.activeElement).toBe(bolzano)
    expect(bolzano!.tabIndex).toBe(0)
  })

  it('offers every point in a list that selects it, and closes on Escape', async () => {
    const { wrapper } = await mountMap()
    const toggle = wrapper.find('button[aria-expanded]')
    expect(toggle.text()).toContain('Places (2)')
    await toggle.trigger('click')
    const entries = wrapper.findAll('ul button')
    expect(entries.map((e) => e.text())).toEqual(['Parking Bolzano', 'Parking Merano'])
    await entries[1]!.trigger('click')
    expect(wrapper.emitted('update:selected')![0]).toEqual(['b'])
    expect(wrapper.find('ul').exists()).toBe(false)
  })

  it('renders the detail slot for the selected point and clears the selection from its close button', async () => {
    const { wrapper } = await mountMap({ selected: 'a' }, { detail: '<template #detail="{ point }"><p>Detail of {{ point.label }}</p></template>' })
    const panel = wrapper.find('aside')
    expect(panel.text()).toContain('Detail of Parking Bolzano')
    await panel.find('button').trigger('click')
    expect(wrapper.emitted('update:selected')![0]).toEqual([undefined])
  })

  it('shows no detail panel without the slot, and the legend slot when given', async () => {
    const { wrapper } = await mountMap({ selected: 'a' }, { legend: '<span>Legend text</span>' })
    expect(wrapper.find('aside').exists()).toBe(false)
    expect(wrapper.text()).toContain('Legend text')
  })

  it('uses translated labels', async () => {
    const { wrapper } = await mountMap({ labels: { list: 'Orte', map: 'Karte' } })
    expect(wrapper.attributes('aria-label')).toBe('Karte')
    expect(wrapper.text()).toContain('Orte (2)')
  })

  it('renders points as inert elements when they are not selectable', async () => {
    const { map } = await mountMap({ selectable: false })
    await paint(map, rendered('a'))
    expect(document.body.querySelector('[aria-label="Parking Bolzano"]')).toBeNull()
    expect(fakes.markers[0]!.options.element.style.pointerEvents).toBe('none')
  })

  it('removes the map and its markers on unmount', async () => {
    const { wrapper, map } = await mountMap()
    await paint(map, rendered('a'))
    wrapper.unmount()
    expect(map.removed).toBe(true)
    expect(fakes.markers.every((m) => m.removed)).toBe(true)
  })

  it('keeps two maps apart', async () => {
    await mountMap()
    await mountMap()
    expect(fakes.maps).toHaveLength(2)
    expect(fakes.maps[0]!.options.container).not.toBe(fakes.maps[1]!.options.container)
  })

  it('emits ready once and boundschange on moveend', async () => {
    const { wrapper, map } = await mountMap()
    map.fire('style.load')
    map.fire('moveend')
    expect(wrapper.emitted('ready')).toHaveLength(1)
    expect(wrapper.emitted('boundschange')![0]).toEqual([[10, 46, 12, 47]])
  })

  it('restyles in place and reinstalls the data when the style URL changes', async () => {
    const { wrapper, map } = await mountMap()
    await wrapper.setProps({ styleUrl: 'https://example.test/other.json' })
    expect(map.calls.find(([name]) => name === 'setStyle')![1]).toBe('https://example.test/other.json')
    expect(map.getSource('points')).toBeDefined()
  })

  it('says so when the map cannot start, and keeps the list', async () => {
    fakes.fail = true
    const wrapper = mount(MapView, { props: { points }, attachTo: document.body })
    await vi.waitFor(() => expect(wrapper.find('[role=alert]').exists()).toBe(true))
    expect(wrapper.find('[role=alert]').text()).toBe('The map could not be loaded.')
    await wrapper.find('button[aria-expanded]').trigger('click')
    expect(wrapper.findAll('ul button')).toHaveLength(2)
  })
})
